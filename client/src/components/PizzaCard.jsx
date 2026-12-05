import React from 'react';

function PizzaCard({ pizza = { name: 'Без названия', size: 'средняя', sauce: 'томатный', price: 0, description: '' }, onOpen }) {
  return (
    <div className="card">
      <h3>{pizza.name}</h3>
      <p>Размер: {pizza.size}</p>
      <p>Соус: {pizza.sauce}</p>
      <p className="price">{pizza.price} BYN</p>
      <p>{pizza.description}</p>
      <button className="btn" onClick={() => onOpen(pizza.id)}>Подробнее</button>
    </div>
  );
}

export default PizzaCard;