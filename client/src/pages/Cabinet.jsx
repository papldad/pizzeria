import React, { useState, useEffect } from 'react';
import { api, formatDate } from '../api.js';

export default function Cabinet({ user }) {
  const [orders, setOrders] = useState([]);
  const [pizzas, setPizzas] = useState([]);
  const [couriers, setCouriers] = useState([]);
  const [error, setError] = useState('');
  const [orderForm, setOrderForm] = useState({ clientName: '', phone: '', address: '', pizza: '', quantity: 1, deliveryDate: '', courier: '' });
  const [pizzaForm, setPizzaForm] = useState({ name: '', size: 'средняя', sauce: 'томатный', price: '', description: '' });
  const [editId, setEditId] = useState(null);

  function load() {
    api.getOrders().then(setOrders).catch((e) => setError(e.message));
    api.getPizzas({}).then(setPizzas).catch(() => {});
    api.getCouriers().then(setCouriers).catch(() => {});
  }

  useEffect(load, []);

  async function submitOrder(e) {
    e.preventDefault();
    setError('');
    if (orderForm.clientName.trim().length < 2) { setError('Имя клиента минимум 2 символа'); return; }
    if (!/^\+375\(\d{2}\)\d{3}-\d{2}-\d{2}$/.test(orderForm.phone)) { setError('Телефон: +375(XX)XXX-XX-XX'); return; }
    if (!orderForm.address) { setError('Укажите адрес'); return; }
    if (!orderForm.pizza) { setError('Выберите пиццу'); return; }
    if (!orderForm.deliveryDate) { setError('Укажите дату доставки'); return; }
    try {
      await api.createOrder(orderForm);
      setOrderForm({ clientName: '', phone: '', address: '', pizza: '', quantity: 1, deliveryDate: '', courier: '' });
      load();
    } catch (err) { setError(err.message); }
  }

  async function submitPizza(e) {
    e.preventDefault();
    setError('');
    if (pizzaForm.name.trim().length < 2) { setError('Название минимум 2 символа'); return; }
    if (!pizzaForm.price || Number(pizzaForm.price) <= 0) { setError('Цена больше 0'); return; }
    try {
      if (editId) await api.updatePizza(editId, pizzaForm);
      else await api.createPizza(pizzaForm);
      setPizzaForm({ name: '', size: 'средняя', sauce: 'томатный', price: '', description: '' });
      setEditId(null);
      load();
    } catch (err) { setError(err.message); }
  }

  async function removePizza(id) { await api.deletePizza(id); load(); }
  async function removeOrder(id) { await api.deleteOrder(id); load(); }
  async function changeStatus(id, status) { await api.updateOrder(id, status); load(); }
  function editPizza(p) {
    setEditId(p.id);
    setPizzaForm({ name: p.name, size: p.size, sauce: p.sauce, price: p.price, description: p.description });
  }

  const byClient = {};
  const byCourier = {};
  orders.forEach((o) => {
    const sum = (o.Pizza ? o.Pizza.price : 0) * o.quantity;
    if (o.Client) byClient[o.Client.name] = (byClient[o.Client.name] || 0) + 1;
    if (o.Courier) byCourier[o.Courier.name] = (byCourier[o.Courier.name] || 0) + sum;
  });

  return (
    <div className="cabinet">
      <h1>Кабинет ({user.role})</h1>
      {error && <p className="error">{error}</p>}

      <h2>Заказы</h2>
      <table>
        <thead>
          <tr><th>Клиент</th><th>Пицца</th><th>Кол-во</th><th>Сумма</th><th>Доставка</th><th>Статус</th><th>Курьер</th>{user.role === 'admin' && <th>Действия</th>}</tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id}>
              <td>{o.Client ? o.Client.name : '—'}</td>
              <td>{o.Pizza ? o.Pizza.name : '—'}</td>
              <td>{o.quantity}</td>
              <td>{o.Pizza ? (o.Pizza.price * o.quantity).toFixed(2) : 0} BYN</td>
              <td>{formatDate(o.deliveryDate)}</td>
              <td>{o.status}</td>
              <td>{o.Courier ? o.Courier.name : '—'}</td>
              {user.role === 'admin' && (
                <td>
                  <select value={o.status} onChange={(e) => changeStatus(o.id, e.target.value)}>
                    <option value="новый">новый</option>
                    <option value="доставляется">доставляется</option>
                    <option value="завершен">завершен</option>
                  </select>
                  <button className="btn" onClick={() => removeOrder(o.id)}>Удалить</button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Заказов по клиентам</h3>
      <ul>{Object.keys(byClient).map((k) => <li key={k}>{k}: {byClient[k]}</li>)}</ul>
      <h3>Суммы по курьерам</h3>
      <ul>{Object.keys(byCourier).map((k) => <li key={k}>{k}: {byCourier[k].toFixed(2)} BYN</li>)}</ul>

      <h2>Новый заказ</h2>
      <form onSubmit={submitOrder}>
        <div className="field"><label>Имя клиента</label><input value={orderForm.clientName} onChange={(e) => setOrderForm({ ...orderForm, clientName: e.target.value })} /></div>
        <div className="field"><label>Телефон</label><input placeholder="+375(29)123-45-67" value={orderForm.phone} onChange={(e) => setOrderForm({ ...orderForm, phone: e.target.value })} /></div>
        <div className="field"><label>Адрес</label><input value={orderForm.address} onChange={(e) => setOrderForm({ ...orderForm, address: e.target.value })} /></div>
        <div className="field"><label>Пицца</label>
          <select value={orderForm.pizza} onChange={(e) => setOrderForm({ ...orderForm, pizza: e.target.value })}>
            <option value="">— выберите —</option>
            {pizzas.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.price} BYN)</option>)}
          </select>
        </div>
        <div className="field"><label>Количество</label><input type="number" min="1" max="20" value={orderForm.quantity} onChange={(e) => setOrderForm({ ...orderForm, quantity: e.target.value })} /></div>
        <div className="field"><label>Дата доставки</label><input type="date" value={orderForm.deliveryDate} onChange={(e) => setOrderForm({ ...orderForm, deliveryDate: e.target.value })} /></div>
        <div className="field"><label>Курьер</label>
          <select value={orderForm.courier} onChange={(e) => setOrderForm({ ...orderForm, courier: e.target.value })}>
            <option value="">— без курьера —</option>
            {couriers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <button className="btn" type="submit">Создать заказ</button>
      </form>

      {user.role === 'admin' && (
        <>
          <h2>{editId ? 'Редактирование пиццы' : 'Новая пицца'}</h2>
          <form onSubmit={submitPizza}>
            <div className="field"><label>Название</label><input value={pizzaForm.name} onChange={(e) => setPizzaForm({ ...pizzaForm, name: e.target.value })} /></div>
            <div className="field"><label>Размер</label>
              <select value={pizzaForm.size} onChange={(e) => setPizzaForm({ ...pizzaForm, size: e.target.value })}>
                <option value="маленькая">маленькая</option>
                <option value="средняя">средняя</option>
                <option value="большая">большая</option>
              </select>
            </div>
            <div className="field"><label>Соус</label>
              <select value={pizzaForm.sauce} onChange={(e) => setPizzaForm({ ...pizzaForm, sauce: e.target.value })}>
                <option value="томатный">томатный</option>
                <option value="сливочный">сливочный</option>
                <option value="сырный">сырный</option>
              </select>
            </div>
            <div className="field"><label>Цена</label><input type="number" step="0.1" value={pizzaForm.price} onChange={(e) => setPizzaForm({ ...pizzaForm, price: e.target.value })} /></div>
            <div className="field"><label>Описание</label><input value={pizzaForm.description} onChange={(e) => setPizzaForm({ ...pizzaForm, description: e.target.value })} /></div>
            <button className="btn" type="submit">{editId ? 'Сохранить' : 'Добавить'}</button>
          </form>
          <h3>Все пиццы</h3>
          <ul>
            {pizzas.map((p) => (
              <li key={p.id}>
                {p.name} — {p.price} BYN
                <button className="btn" onClick={() => editPizza(p)}>Ред.</button>
                <button className="btn" onClick={() => removePizza(p.id)}>Удалить</button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}