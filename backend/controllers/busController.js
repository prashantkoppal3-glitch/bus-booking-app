const Bus = require("../models/Bus");

// Get all buses
exports.getAllBuses = async (req, res) => {
  try {
    const buses = await Bus.findAll();
    res.json(buses);
  } catch (err) {
    console.error("Error fetching buses:", err);
    res.status(500).json({ message: "Error fetching buses", error: err.message });
  }
};

// Get bus by ID
exports.getBusById = async (req, res) => {
  try {
    const bus = await Bus.findByPk(req.params.id);
    if (!bus) {
      return res.status(404).json({ message: "Bus not found" });
    }
    res.json(bus);
  } catch (err) {
    console.error("Error fetching bus:", err);
    res.status(500).json({ message: "Error fetching bus", error: err.message });
  }
};

// Add new bus (Admin only)
exports.addBus = async (req, res) => {
  try {
    const { name, from, to, price, totalSeats } = req.body;

    if (!name || !from || !to || !price) {
      return res.status(400).json({ message: "All fields required" });
    }

    const bus = await Bus.create({
      name,
      from,
      to,
      price,
      totalSeats: totalSeats || 50,
    });

    res.json({ message: "Bus added successfully", bus });
  } catch (err) {
    console.error("Error adding bus:", err);
    res.status(500).json({ message: "Error adding bus", error: err.message });
  }
};

// Update bus
exports.updateBus = async (req, res) => {
  try {
    const bus = await Bus.findByPk(req.params.id);
    if (!bus) {
      return res.status(404).json({ message: "Bus not found" });
    }

    await bus.update(req.body);
    res.json({ message: "Bus updated successfully", bus });
  } catch (err) {
    console.error("Error updating bus:", err);
    res.status(500).json({ message: "Error updating bus", error: err.message });
  }
};

// Delete bus
exports.deleteBus = async (req, res) => {
  try {
    const bus = await Bus.findByPk(req.params.id);
    if (!bus) {
      return res.status(404).json({ message: "Bus not found" });
    }

    await bus.destroy();
    res.json({ message: "Bus deleted successfully" });
  } catch (err) {
    console.error("Error deleting bus:", err);
    res.status(500).json({ message: "Error deleting bus", error: err.message });
  }
};
