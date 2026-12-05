import React, { useState } from 'react';
import { api } from '../api.js';

export default function Auth({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (username.trim().length < 3) { setError('Логин минимум 3 символа'); return; }
    if (password.length < 6) { setError('Пароль минимум 6 символов'); return; }
    try {
      const data = mode === 'login'
        ? await api.login({ username, password })
        : await api.register({ username, password });
      onLogin(data);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="auth">
      <h1>{mode === 'login' ? 'Вход' : 'Регистрация'}</h1>
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label>Логин</label>
          <input value={username} onChange={(e) => setUsername(e.target.value)} />
        </div>
        <div className="field">
          <label>Пароль</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && <p className="error">{error}</p>}
        <button className="btn" type="submit">{mode === 'login' ? 'Войти' : 'Зарегистрироваться'}</button>
        <button className="btn" type="button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
          {mode === 'login' ? 'Нет аккаунта? Регистрация' : 'Есть аккаунт? Вход'}
        </button>
      </form>
            <div className="oauth">
        <a className="btn" href="/api/auth/google">Войти через Google</a>
        <a className="btn" href="/api/auth/facebook">Войти через Facebook</a>
      </div>
    </div>
  );
}