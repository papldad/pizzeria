require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, Pizza, Client, Courier, Order, User } = require('./models');

async function seed() {
  await sequelize.sync({ force: true });

  const pizzaData = [
    { name: 'Маргарита', size: 'средняя', sauce: 'томатный', price: 12, description: 'Томаты, моцарелла, базилик' },
    { name: 'Пепперони', size: 'средняя', sauce: 'томатный', price: 15, description: 'Острая салями и моцарелла' },
    { name: 'Четыре сыра', size: 'большая', sauce: 'сырный', price: 19, description: 'Моцарелла, пармезан, горгонзола, чеддер' },
    { name: 'Гавайская', size: 'средняя', sauce: 'сливочный', price: 14, description: 'Курица и ананасы' },
    { name: 'Карбонара', size: 'большая', sauce: 'сливочный', price: 18, description: 'Бекон, сливки, пармезан' },
    { name: 'Мясная', size: 'большая', sauce: 'томатный', price: 20, description: 'Говядина, ветчина, салями' },
    { name: 'Грибная', size: 'маленькая', sauce: 'сливочный', price: 10, description: 'Шампиньоны и сливочный соус' },
    { name: 'Вегетарианская', size: 'средняя', sauce: 'томатный', price: 13, description: 'Перец, томаты, оливки, грибы' },
    { name: 'Барбекю', size: 'большая', sauce: 'томатный', price: 21, description: 'Курица, соус барбекю, лук' },
    { name: 'Морская', size: 'средняя', sauce: 'сливочный', price: 22, description: 'Креветки и мидии' },
    { name: 'Деревенская', size: 'маленькая', sauce: 'сырный', price: 11, description: 'Картофель, бекон, сыр' },
    { name: 'Острая диабло', size: 'средняя', sauce: 'томатный', price: 16, description: 'Халапеньо, салями, чили' }
  ];
  const pizzas = [];
  for (const p of pizzaData) pizzas.push(await Pizza.create(p));

  const couriers = [];
  couriers.push(await Courier.create({ name: 'Иванов Иван', phone: '+375(29)111-22-33' }));
  couriers.push(await Courier.create({ name: 'Петров Петр', phone: '+375(33)444-55-66' }));
  couriers.push(await Courier.create({ name: 'Сидоров Сидор', phone: '+375(44)777-88-99' }));

  const clients = [];
  clients.push(await Client.create({ name: 'Анна Смирнова', phone: '+375(29)123-45-67', address: 'Минск, ул. Ленина 1', email: 'anna@mail.by' }));
  clients.push(await Client.create({ name: 'Олег Козлов', phone: '+375(33)234-56-78', address: 'Минск, ул. Мира 5' }));
  clients.push(await Client.create({ name: 'Мария Волк', phone: '+375(44)345-67-89', address: 'Минск, пр. Победы 10' }));

  await Order.create({ clientId: clients[0].id, pizzaId: pizzas[0].id, courierId: couriers[0].id, quantity: 2, deliveryDate: new Date('2026-12-05'), status: 'новый' });
  await Order.create({ clientId: clients[1].id, pizzaId: pizzas[2].id, courierId: couriers[1].id, quantity: 1, deliveryDate: new Date('2026-12-04'), status: 'доставляется' });
  await Order.create({ clientId: clients[2].id, pizzaId: pizzas[4].id, quantity: 3, deliveryDate: new Date('2026-12-03'), status: 'завершен' });
  await Order.create({ clientId: clients[0].id, pizzaId: pizzas[8].id, courierId: couriers[2].id, quantity: 1, deliveryDate: new Date('2026-12-06'), status: 'новый' });

  await User.create({ username: 'admin', password: await bcrypt.hash('admin123', 10), role: 'admin' });
  await User.create({ username: 'staff', password: await bcrypt.hash('staff123', 10), role: 'staff' });

  console.log('Готово: 12 пицц, 3 курьера, 3 клиента, 4 заказа, 2 пользователя');
  await sequelize.close();
}

if (require.main === module) {
  seed().then(() => sequelize.close());
}

module.exports = { seed };