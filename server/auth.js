const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('./models');

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || username.length < 3) return res.status(400).json({ error: 'Логин минимум 3 символа' });
    if (!password || password.length < 6) return res.status(400).json({ error: 'Пароль минимум 6 символов' });
    const exists = await User.findOne({ where: { username } });
    if (exists) return res.status(400).json({ error: 'Логин уже занят' });
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ username, password: hash });
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET);
    res.json({ token, username: user.username, role: user.role });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ where: { username } });
    if (!user) return res.status(400).json({ error: 'Неверный логин или пароль' });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ error: 'Неверный логин или пароль' });
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET);
    res.json({ token, username: user.username, role: user.role });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Нужна авторизация' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (e) {
    res.status(401).json({ error: 'Неверный токен' });
  }
}

function adminOnly(req, res, next) {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Только для администратора' });
  next();
}

const crypto = require('crypto');

function oauthRedirect(req, path) {
  return req.protocol + '://' + req.get('host') + '/api/auth/' + path;
}

function finishOAuth(res, user) {
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET);
  const base = process.env.CLIENT_URL || '/';
  res.redirect(base + '?token=' + token + '&username=' + encodeURIComponent(user.username) + '&role=' + user.role);
}

async function findOrCreateOAuthUser(username) {
  let user = await User.findOne({ where: { username } });
  if (!user) {
    const random = crypto.randomBytes(16).toString('hex');
    user = await User.create({ username, password: await bcrypt.hash(random, 10) });
  }
  return user;
}

router.get('/google', (req, res) => {
  const url = 'https://accounts.google.com/o/oauth2/v2/auth' +
    '?client_id=' + process.env.GOOGLE_CLIENT_ID +
    '&redirect_uri=' + encodeURIComponent(oauthRedirect(req, 'google/callback')) +
    '&response_type=code&scope=' + encodeURIComponent('openid email profile');
  res.redirect(url);
});

router.get('/google/callback', async (req, res) => {
  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: req.query.code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: oauthRedirect(req, 'google/callback'),
        grant_type: 'authorization_code'
      })
    });
    const tokens = await tokenRes.json();
    const profileRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: 'Bearer ' + tokens.access_token }
    });
    const profile = await profileRes.json();
    const user = await findOrCreateOAuthUser(profile.email || 'google_' + profile.id);
    finishOAuth(res, user);
  } catch (e) {
    res.redirect((process.env.CLIENT_URL || '/') + '?error=oauth');
  }
});

router.get('/facebook', (req, res) => {
  const url = 'https://www.facebook.com/v19.0/dialog/oauth' +
    '?client_id=' + process.env.FACEBOOK_CLIENT_ID +
    '&redirect_uri=' + encodeURIComponent(oauthRedirect(req, 'facebook/callback')) +
    '&scope=email,public_profile';
  res.redirect(url);
});

router.get('/facebook/callback', async (req, res) => {
  try {
    const redirect = encodeURIComponent(oauthRedirect(req, 'facebook/callback'));
    const tokenRes = await fetch('https://graph.facebook.com/v19.0/oauth/access_token' +
      '?client_id=' + process.env.FACEBOOK_CLIENT_ID +
      '&client_secret=' + process.env.FACEBOOK_CLIENT_SECRET +
      '&redirect_uri=' + redirect +
      '&code=' + req.query.code);
    const tokens = await tokenRes.json();
    const profileRes = await fetch('https://graph.facebook.com/me?fields=id,name,email&access_token=' + tokens.access_token);
    const profile = await profileRes.json();
    const user = await findOrCreateOAuthUser(profile.email || 'fb_' + profile.id);
    finishOAuth(res, user);
  } catch (e) {
    res.redirect((process.env.CLIENT_URL || '/') + '?error=oauth');
  }
});

module.exports = { router, auth, adminOnly };