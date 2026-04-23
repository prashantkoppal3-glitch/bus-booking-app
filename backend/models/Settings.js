const { DataTypes } = require("sequelize");
const { sequelize } = require("../configure/db");

const Settings = sequelize.define("Settings", {
  key: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
  },
  value: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  type: {
    type: DataTypes.ENUM('string', 'number', 'boolean', 'json'),
    defaultValue: 'string',
  },
}, {
  timestamps: true,
});

module.exports = Settings;
