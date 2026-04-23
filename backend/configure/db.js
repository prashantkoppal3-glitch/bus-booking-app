const { Sequelize } = require("sequelize");

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    dialect: "mysql",
    logging: false,
  }
);

const connectDB = async () => {
  try {
    // Import all models
    const User = require("../models/User");
    const Bus = require("../models/Bus");
    const Booking = require("../models/Booking");
    const Maintenance = require("../models/Maintenance");
    const Payment = require("../models/Payment");
    const Settings = require("../models/Settings");

    // Set up relationships
    Booking.belongsTo(User, { foreignKey: "userId" });
    Booking.belongsTo(Bus, { foreignKey: "busId" });
    User.hasMany(Booking, { foreignKey: "userId" });
    Bus.hasMany(Booking, { foreignKey: "busId" });

    Maintenance.belongsTo(Bus, { foreignKey: "busId" });
    Bus.hasMany(Maintenance, { foreignKey: "busId" });

    Payment.belongsTo(Booking, { foreignKey: "bookingId" });
    Booking.hasMany(Payment, { foreignKey: "bookingId" });

    await sequelize.authenticate();
    // Use force: true to drop and recreate all tables (for development)
    // Change to force: false for production
    await sequelize.sync({ force: true });
    console.log("MySQL Connected");
  } catch (err) {
    console.log(err);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };