const { DataTypes } = require("sequelize");
const { sequelize } = require("../configure/db");

const Bus = sequelize.define("Bus", {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  from: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  to: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  totalSeats: {
    type: DataTypes.INTEGER,
    defaultValue: 40,
  },
  status: {
    type: DataTypes.ENUM('active', 'maintenance', 'inactive'),
    defaultValue: 'active',
  },
  departureTime: {
    type: DataTypes.TIME,
    allowNull: true,
  },
  lastMaintenanceDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
}, {
  timestamps: true,
});

module.exports = Bus;
