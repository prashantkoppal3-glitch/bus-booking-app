const Bus = require("../models/Bus");
const Booking = require("../models/Booking");
const Maintenance = require("../models/Maintenance");
const Settings = require("../models/Settings");
const User = require("../models/User");

// Get all maintenance records
exports.getAllMaintenance = async (req, res) => {
  try {
    const maintenance = await Maintenance.findAll({
      include: [{ model: Bus, attributes: ["id", "name"] }],
      order: [['startDate', 'DESC']]
    });

    res.json(maintenance);
  } catch (err) {
    console.error("Error fetching maintenance:", err);
    res.status(500).json({ message: "Error fetching maintenance", error: err.message });
  }
};

// Schedule bus maintenance
exports.scheduleMaintenance = async (req, res) => {
  try {
    const { busId, type, description, startDate, endDate, cost } = req.body;

    const bus = await Bus.findByPk(busId);
    if (!bus) {
      return res.status(404).json({ message: "Bus not found" });
    }

    const maintenance = await Maintenance.create({
      busId,
      type,
      description,
      startDate,
      endDate,
      cost
    });

    // Update bus status to maintenance
    await bus.update({ status: 'maintenance', lastMaintenanceDate: new Date() });

    res.json({ message: "Maintenance scheduled successfully", maintenance });
  } catch (err) {
    console.error("Error scheduling maintenance:", err);
    res.status(500).json({ message: "Error scheduling maintenance", error: err.message });
  }
};

// Update maintenance status
exports.updateMaintenanceStatus = async (req, res) => {
  try {
    const { maintenanceId } = req.params;
    const { status, endDate } = req.body;

    const maintenance = await Maintenance.findByPk(maintenanceId);
    if (!maintenance) {
      return res.status(404).json({ message: "Maintenance record not found" });
    }

    maintenance.status = status;
    if (endDate) maintenance.endDate = endDate;

    await maintenance.save();

    // If maintenance completed, update bus status back to active
    if (status === 'completed') {
      const bus = await Bus.findByPk(maintenance.busId);
      if (bus) {
        await bus.update({ status: 'active' });
      }
    }

    res.json({ message: "Maintenance updated", maintenance });
  } catch (err) {
    console.error("Error updating maintenance:", err);
    res.status(500).json({ message: "Error updating maintenance", error: err.message });
  }
};

// Update bus details
exports.updateBus = async (req, res) => {
  try {
    const { busId } = req.params;
    const { name, from, to, price, totalSeats, departureTime, status } = req.body;

    const bus = await Bus.findByPk(busId);
    if (!bus) {
      return res.status(404).json({ message: "Bus not found" });
    }

    const updates = {};
    if (name) updates.name = name;
    if (from) updates.from = from;
    if (to) updates.to = to;
    if (price) updates.price = price;
    if (totalSeats) updates.totalSeats = totalSeats;
    if (departureTime) updates.departureTime = departureTime;
    if (status) updates.status = status;

    await bus.update(updates);
    res.json({ message: "Bus updated successfully", bus });
  } catch (err) {
    console.error("Error updating bus:", err);
    res.status(500).json({ message: "Error updating bus", error: err.message });
  }
};

// Get all settings
exports.getAllSettings = async (req, res) => {
  try {
    const settings = await Settings.findAll();
    
    // Convert to object for easier access
    const settingsObj = {};
    settings.forEach(s => {
      settingsObj[s.key] = JSON.parse(s.value);
    });

    res.json(settingsObj);
  } catch (err) {
    console.error("Error fetching settings:", err);
    res.status(500).json({ message: "Error fetching settings", error: err.message });
  }
};

// Update setting
exports.updateSetting = async (req, res) => {
  try {
    const { key, value, type } = req.body;

    if (!key || value === undefined) {
      return res.status(400).json({ message: "Key and value required" });
    }

    const settingType = type || 'string';
    const stringValue = typeof value === 'string' ? value : JSON.stringify(value);

    const [setting] = await Settings.findOrCreate({
      where: { key },
      defaults: { value: stringValue, type: settingType }
    });

    if (!setting.isNewRecord) {
      await setting.update({ value: stringValue, type: settingType });
    }

    res.json({ message: "Setting updated successfully", setting });
  } catch (err) {
    console.error("Error updating setting:", err);
    res.status(500).json({ message: "Error updating setting", error: err.message });
  }
};

// Get dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const [buses, bookings, users, maintenance] = await Promise.all([
      Bus.findAll(),
      Booking.findAll({
        include: [{ model: Bus, attributes: ["id", "name", "from", "to", "price"] }]
      }),
      User.findAll(),
      Maintenance.findAll()
    ]);

    const totalRevenue = bookings.reduce((sum, b) => {
      const seatCount = Array.isArray(b.seats) ? b.seats.length : 0;
      const price = Number(b.Bus?.price) || 0;
      return sum + (seatCount * price);
    }, 0);

    const activeUsers = users.filter(u => u.isActive).length;
    const maintenanceScheduled = maintenance.filter(m => m.status === 'scheduled').length;
    const maintenanceInProgress = maintenance.filter(m => m.status === 'in-progress').length;

    const revenueByRoute = {};
    bookings.forEach(b => {
      const route = `${b.Bus?.from} - ${b.Bus?.to}`;
      const seatCount = Array.isArray(b.seats) ? b.seats.length : 0;
      const price = Number(b.Bus?.price) || 0;
      const amount = seatCount * price;

      if (!revenueByRoute[route]) {
        revenueByRoute[route] = 0;
      }
      revenueByRoute[route] += amount;
    });

    const topRoutes = Object.entries(revenueByRoute)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([route, revenue]) => ({ route, revenue }));

    res.json({
      totalBuses: buses.length,
      activeBuses: buses.filter(b => b.status === 'active').length,
      totalBookings: bookings.length,
      totalUsers: users.length,
      activeUsers,
      totalRevenue,
      maintenanceScheduled,
      maintenanceInProgress,
      topRoutes
    });
  } catch (err) {
    console.error("Error fetching dashboard stats:", err);
    res.status(500).json({ message: "Error fetching stats", error: err.message });
  }
};

// Export data as CSV
exports.exportBookingsCSV = async (req, res) => {
  try {
    const bookings = await Booking.findAll({
      include: [
        { model: User, attributes: ["name", "email"] },
        { model: Bus, attributes: ["name", "from", "to", "price"] }
      ]
    });

    let csv = "Booking ID,Customer,Email,Bus,From,To,Seats,Total Amount,Status,Payment Status,Date\n";

    bookings.forEach(b => {
      const seatCount = Array.isArray(b.seats) ? b.seats.length : 0;
      const total = seatCount * Number(b.Bus.price);
      const seats = Array.isArray(b.seats) ? b.seats.join(';') : '';

      csv += `${b.id},"${b.User.name}","${b.User.email}","${b.Bus.name}","${b.Bus.from}","${b.Bus.to}","${seats}",${total},"${b.status}","${b.paymentStatus}","${b.createdAt}"\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="bookings.csv"');
    res.send(csv);
  } catch (err) {
    console.error("Error exporting CSV:", err);
    res.status(500).json({ message: "Error exporting data", error: err.message });
  }
};

// Export users as CSV
exports.exportUsersCSV = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ["password"] }
    });

    let csv = "User ID,Name,Email,Status,Created At\n";

    users.forEach(u => {
      csv += `${u.id},"${u.name}","${u.email}","${u.isActive ? 'Active' : 'Inactive'}","${u.createdAt}"\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="users.csv"');
    res.send(csv);
  } catch (err) {
    console.error("Error exporting CSV:", err);
    res.status(500).json({ message: "Error exporting data", error: err.message });
  }
};
