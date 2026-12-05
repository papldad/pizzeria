import React, { useState, useEffect } from 'react';
import { api, formatDate } from '../api.js';

export default function PizzaDetail({ id, onBack }) {
  const [pizza, setPizza] = useState(null);

  useEffect(() => {
    api.getPizza(id).then(setPizza).catch(() => setPizza(null));
  }, [id]);

  if (!pizza) return <p>Загрузка...</p>;

  return (
    <div className="detail">
      <button className="btn" onClick={onBack}>Назад в каталог</button>
      <h1>{pizza.name}</h1>
      <p>Размер: {pizza.size}</p>
      <p>Соус: {pizza.sauce}</p>
      <p className="price">{pizza.price} BYN</p>
      <p>{pizza.description}</p>
      <p>Добавлено: {formatDate(pizza.createdAt)}</p>
      <p>Изменено: {formatDate(pizza.updatedAt)}</p>
    </div>
  );
}