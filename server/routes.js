const express = require('express');
const { Op } = require('sequelize');
const { sequelize, Pizza, Client, Courier, Order } = require('./models');
const { auth, adminOnly } = require('./auth');

const router = express.Router();

// каталог: поиск, сортировка, фильтры (доступно всем)
router.get('/pizzas', async (req, res) => {
  const { search, sort, size, sauce, minPrice, maxPrice } = req.query;
  const where = {};
  if (search) {
    where.name = sequelize.where(sequelize.fn('LOWER', sequelize.col('name')), { [Op.like]: '%' + search.toLowerCase() + '%' });
  }
  if (size) where.size = size;
  if (sauce) where.sauce = sauce;
  if (minPrice || maxPrice) {
    where.price = {};
    if (minPrice) where.price[Op.gte] = Number(minPrice);
    if (maxPrice) where.price[Op.lte] = Number(maxPrice);
  }
  let order = [['name', 'ASC']];
  if (sort === 'price') order = [['price', 'ASC']];
  if (sort === '-price') order = [['price', 'DESC']];
  const pizzas = await Pizza.findAll({ where, order });
  res.json(pizzas);
});

router.get('/pizzas/:id', async (req, res) => {
  const pizza = await Pizza.findByPk(req.params.id);
  if (!pizza) return res.status(404).json({ error: 'Пицца не найдена' });
  res.json(pizza);
});

// валидация на сервере
function checkPizza(req, res, next) {
  const { name, price, size, sauce } = req.body;
  if (!name || name.trim().length < 2) return res.status(400).json({ error: 'Название минимум 2 символа' });
  if (!price || Number(price) <= 0) return res.status(400).json({ error: 'Цена должна быть больше 0' });
  if (!['маленькая', 'средняя', 'большая'].includes(size)) return res.status(400).json({ error: 'Неверный размер' });
  if (!['томатный', 'сливочный', 'сырный'].includes(sauce)) return res.status(400).json({ error: 'Неверный соус' });
  next();
}

router.post('/pizzas', auth, adminOnly, checkPizza, async (req, res) => {
  try {
    const pizza = await Pizza.create(req.body);
    res.json(pizza);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.put('/pizzas/:id', auth, adminOnly, checkPizza, async (req, res) => {
  try {
    const pizza = await Pizza.findByPk(req.params.id);
    if (!pizza) return res.status(404).json({ error: 'Пицца не найдена' });
    await pizza.update(req.body);
    res.json(pizza);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.delete('/pizzas/:id', auth, adminOnly, async (req, res) => {
  await Pizza.destroy({ where: { id: req.params.id } });
  res.json({ ok: true });
});

router.get('/couriers', async (req, res) => {
  res.json(await Courier.findAll({ order: [['name', 'ASC']] }));
});

// заказы: просмотр и создание для авторизованных
router.get('/orders', auth, async (req, res) => {
  const orders = await Order.findAll({ include: [Client, Pizza, Courier], order: [['orderDate', 'DESC']] });
  res.json(orders);
});

router.post('/orders', auth, async (req, res) => {
  try {
    const { clientName, phone, address, pizza, quantity, deliveryDate, courier } = req.body;
    if (!clientName || clientName.trim().length < 2) return res.status(400).json({ error: 'Укажите имя клиента' });
    if (!/^\+375\(\d{2}\)\d{3}-\d{2}-\d{2}$/.test(phone || '')) return res.status(400).json({ error: 'Телефон: +375(XX)XXX-XX-XX' });
    if (!address) return res.status(400).json({ error: 'Укажите адрес' });
    if (!quantity || quantity < 1) return res.status(400).json({ error: 'Количество минимум 1' });
    let client = await Client.findOne({ where: { phone } });
    if (!client) client = await Client.create({ name: clientName, phone, address });
    const order = await Order.create({
      clientId: client.id,
      pizzaId: pizza,
      courierId: courier || null,
      quantity,
      deliveryDate
    });
    res.json(order);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.put('/orders/:id', auth, adminOnly, async (req, res) => {
  const order = await Order.findByPk(req.params.id);
  if (!order) return res.status(404).json({ error: 'Заказ не найден' });
  await order.update({ status: req.body.status });
  res.json(order);
});

router.delete('/orders/:id', auth, adminOnly, async (req, res) => {
  await Order.destroy({ where: { id: req.params.id } });
  res.json({ ok: true });
});

router.get('/external', async (req, res) => {
  const result = { rates: [], weather: null };
  try {
    const r = await fetch('https://www.nbrb.by/api/exrates/rates?periodicity=0');
    const data = await r.json();
    result.rates = data.slice(0, 5).map(x => ({ name: x.Cur_Name, code: x.Cur_Abbreviation, rate: x.Cur_OfficialRate, scale: x.Cur_Scale }));
  } catch (e) {}
  try {
    const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=53.9&longitude=27.56&current_weather=true');
    const data = await r.json();
    result.weather = data.current_weather;
  } catch (e) {}
  res.json(result);
});

module.exports = router;