require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { sequelize, Pizza } = require('./models');
const { router: authRouter } = require('./auth');
const apiRouter = require('./routes');
const { seed } = require('./seed');

const app = express();
app.set('trust proxy', 1);
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api', apiRouter);

app.use(express.static(path.join(__dirname, '../client/dist')));
app.get(/^(?!\/api).*/, (req, res) => {
  res.sendFile(path.join(__dirname, '../client/dist/index.html'));
});

sequelize.sync().then(async () => {
  if (await Pizza.count() === 0) await seed();
  app.listen(process.env.PORT || 5000, () => console.log('Сервер запущен'));
}).catch(e => console.log('Ошибка БД:', e.message));