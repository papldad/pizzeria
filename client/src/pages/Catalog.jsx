import React, { useState, useEffect } from 'react';
import PizzaCard from '../components/PizzaCard.jsx';
import { api } from '../api.js';

export default function Catalog({ onOpen, external }) {
  const [pizzas, setPizzas] = useState([]);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('name');
  const [size, setSize] = useState('');
  const [sauce, setSauce] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  useEffect(() => {
    const params = { sort };
    if (search) params.search = search;
    if (size) params.size = size;
    if (sauce) params.sauce = sauce;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;
    api.getPizzas(params).then(setPizzas).catch(() => setPizzas([]));
  }, [search, sort, size, sauce, minPrice, maxPrice]);

  return (
    <div>
      <h1>Каталог пицц</h1>
      <div className="filters">
        <input placeholder="Поиск по названию" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="name">По названию</option>
          <option value="price">Цена по возрастанию</option>
          <option value="-price">Цена по убыванию</option>
        </select>
        <select value={size} onChange={(e) => setSize(e.target.value)}>
          <option value="">Любой размер</option>
          <option value="маленькая">Маленькая</option>
          <option value="средняя">Средняя</option>
          <option value="большая">Большая</option>
        </select>
        <select value={sauce} onChange={(e) => setSauce(e.target.value)}>
          <option value="">Любой соус</option>
          <option value="томатный">Томатный</option>
          <option value="сливочный">Сливочный</option>
          <option value="сырный">Сырный</option>
        </select>
        <input type="number" placeholder="Цена от" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} />
        <input type="number" placeholder="Цена до" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
      </div>
      <div className="catalog">
        {pizzas.map((p) => <PizzaCard key={p.id} pizza={p} onOpen={onOpen} />)}
      </div>
      {pizzas.length === 0 && <p>Ничего не найдено.</p>}

      <h2>Курсы валют и погода</h2>
      <ul>
        {external.rates.map((r) => <li key={r.code}>{r.name}: {r.rate} BYN за {r.scale} {r.code}</li>)}
      </ul>
      {external.weather && <p>Погода в Минске: {external.weather.temperature} °C, ветер {external.weather.windspeed} км/ч</p>}
    </div>
  );
}