import React from 'react';

const NavBar = ({ page, user, onNavigate, onLogout }) => (
  <nav className="navbar">
    <span className="logo">Пиццерия</span>
    <button className={page === 'catalog' ? 'nav-btn active' : 'nav-btn'} onClick={() => onNavigate('catalog')}>Каталог</button>
    {user ? (
      <>
        <button className={page === 'cabinet' ? 'nav-btn active' : 'nav-btn'} onClick={() => onNavigate('cabinet')}>Кабинет</button>
        <span className="user-name">{user.username} ({user.role})</span>
        <button className="nav-btn" onClick={onLogout}>Выйти</button>
      </>
    ) : (
      <button className={page === 'auth' ? 'nav-btn active' : 'nav-btn'} onClick={() => onNavigate('auth')}>Войти</button>
    )}
  </nav>
);

export default NavBar;