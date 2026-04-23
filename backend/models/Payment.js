const { DataTypes } = require("sequelize");
const { sequelize } = require("../configure/db");

const Payment = sequelize.define("Payment", {
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('pending', 'completed', 'failed', 'refunded'),
    defaultValue: 'pending',
  },
  paymentMethod: {
    type: DataTypes.ENUM('card', 'net-banking', 'wallet', 'upi'),
    allowNull: true,
  },
  transactionId: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: true,
  },
  failureReason: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  timestamps: true,
});

module.exports = Payment;
