const API = '/api';

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('token');
  if (token) headers.Authorization = 'Bearer ' + token;
  const res = await fetch(API + path, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Ошибка запроса');
  return data;
}

export function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  return d.toLocaleString('ru-RU') + ' (местная) / ' + d.toUTCString() + ' (UTC)';
}

export const api = {
  getPizzas: (params) => request('/pizzas?' + new URLSearchParams(params)),
  getPizza: (id) => request('/pizzas/' + id),
  createPizza: (body) => request('/pizzas', { method: 'POST', body: JSON.stringify(body) }),
  updatePizza: (id, body) => request('/pizzas/' + id, { method: 'PUT', body: JSON.stringify(body) }),
  deletePizza: (id) => request('/pizzas/' + id, { method: 'DELETE' }),
  getOrders: () => request('/orders'),
  createOrder: (body) => request('/orders', { method: 'POST', body: JSON.stringify(body) }),
  updateOrder: (id, status) => request('/orders/' + id, { method: 'PUT', body: JSON.stringify({ status }) }),
  deleteOrder: (id) => request('/orders/' + id, { method: 'DELETE' }),
  getCouriers: () => request('/couriers'),
  getExternal: () => request('/external'),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) })
};