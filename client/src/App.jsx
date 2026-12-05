import React, { useState, useEffect } from 'react';
import NavBar from './components/NavBar.jsx';
import Clock from './components/Clock.jsx';
import Catalog from './pages/Catalog.jsx';
import PizzaDetail from './pages/PizzaDetail.jsx';
import Auth from './pages/Auth.jsx';
import Cabinet from './pages/Cabinet.jsx';
import { api } from './api.js';

export default function App() {
  const [page, setPage] = useState('catalog');
  const [pizzaId, setPizzaId] = useState(null);
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || 'null'));
  const [external, setExternal] = useState({ rates: [], weather: null });

  useEffect(() => {
    api.getExternal().then(setExternal).catch(() => {});
  }, []);

    useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    if (token) {
      const u = { username: params.get('username'), role: params.get('role') };
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(u));
      setUser(u);
      setPage('cabinet');
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  function openPizza(id) {
    setPizzaId(id);
    setPage('pizza');
  }

  function handleLogin(data) {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify({ username: data.username, role: data.role }));
    setUser({ username: data.username, role: data.role });
    setPage('cabinet');
  }

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setPage('catalog');
  }

  return (
    <div>
      <NavBar page={page} user={user} onNavigate={setPage} onLogout={handleLogout} />
      <main className="container">
        {page === 'catalog' && <Catalog onOpen={openPizza} external={external} />}
        {page === 'pizza' && <PizzaDetail id={pizzaId} onBack={() => setPage('catalog')} />}
        {page === 'auth' && <Auth onLogin={handleLogin} />}
        {page === 'cabinet' && (user ? <Cabinet user={user} /> : <Auth onLogin={handleLogin} />)}
      </main>
      <footer className="footer">
        <Clock />
        <p>Пиццерия, 2026</p>
      </footer>
    </div>
  );
}