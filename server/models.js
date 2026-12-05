const { Sequelize, DataTypes } = require('sequelize');

let sequelize;
if (process.env.DATABASE_URL) {
  sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'postgres',
    logging: false,
    dialectOptions: { ssl: { require: true, rejectUnauthorized: false } }
  });
} else {
  sequelize = new Sequelize({ dialect: 'sqlite', storage: 'db.sqlite', logging: false });
}

const phoneRegex = /^\+375\(\d{2}\)\d{3}-\d{2}-\d{2}$/;

const Pizza = sequelize.define('Pizza', {
  name: { type: DataTypes.STRING, allowNull: false, validate: { len: [2, 100] } },
  size: { type: DataTypes.STRING, allowNull: false, validate: { isIn: [['маленькая', 'средняя', 'большая']] } },
  sauce: { type: DataTypes.STRING, allowNull: false, validate: { isIn: [['томатный', 'сливочный', 'сырный']] } },
  price: { type: DataTypes.FLOAT, allowNull: false, validate: { min: 0.1 } },
  description: { type: DataTypes.STRING, defaultValue: '' }
});

const Client = sequelize.define('Client', {
  name: { type: DataTypes.STRING, allowNull: false, validate: { len: [2, 100] } },
  phone: { type: DataTypes.STRING, allowNull: false, validate: { is: phoneRegex } },
  address: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, defaultValue: '' }
});

const Courier = sequelize.define('Courier', {
  name: { type: DataTypes.STRING, allowNull: false },
  phone: { type: DataTypes.STRING, allowNull: false, validate: { is: phoneRegex } }
});

const Order = sequelize.define('Order', {
  quantity: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1, max: 20 } },
  orderDate: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  deliveryDate: { type: DataTypes.DATE, allowNull: false },
  status: { type: DataTypes.STRING, allowNull: false, defaultValue: 'новый', validate: { isIn: [['новый', 'доставляется', 'завершен']] } }
});

const User = sequelize.define('User', {
  username: { type: DataTypes.STRING, allowNull: false, unique: true, validate: { len: [3, 50] } },
  password: { type: DataTypes.STRING, allowNull: false, validate: { len: [6, 200] } },
  role: { type: DataTypes.STRING, allowNull: false, defaultValue: 'staff', validate: { isIn: [['admin', 'staff']] } }
});

Order.belongsTo(Client, { allowNull: false });
Order.belongsTo(Pizza, { allowNull: false });
Order.belongsTo(Courier);
Client.hasMany(Order);
Pizza.hasMany(Order);

module.exports = { sequelize, Pizza, Client, Courier, Order, User };