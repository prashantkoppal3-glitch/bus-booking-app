const Booking = require("../models/Booking");
const Bus = require("../models/Bus");
const User = require("../models/User");

// Create new booking
exports.createBooking = async (req, res) => {
  try {
    const { busId, seats } = req.body;
    const userId = req.user.id;

    if (!busId || !seats || !Array.isArray(seats)) {
      return res.status(400).json({ message: "Bus ID and seats array required" });
    }

    // Check if bus exists
    const bus = await Bus.findByPk(busId);
    if (!bus) {
      return res.status(404).json({ message: "Bus not found" });
    }

    // Check if seats are already booked
    const existingBooking = await Booking.findAll({ where: { busId } });
    const bookedSeats = [];
    
    existingBooking.forEach(booking => {
      if (booking.seats && Array.isArray(booking.seats)) {
        bookedSeats.push(...booking.seats);
      }
    });

    const conflictSeats = seats.filter(s => bookedSeats.includes(s));
    if (conflictSeats.length > 0) {
      return res.status(400).json({ 
        message: "Some seats are already booked", 
        conflictSeats 
      });
    }

    // Create booking
    const booking = await Booking.create({
      userId,
      busId,
      seats,
    });

    res.json({ message: "Booking successful", booking });
  } catch (err) {
    console.error("Error creating booking:", err);
    res.status(500).json({ message: "Error creating booking", error: err.message });
  }
};

// Get booked seats for a bus
exports.getBookedSeats = async (req, res) => {
  try {
    const { busId } = req.params;

    const bookings = await Booking.findAll({ 
      where: { busId },
      attributes: ["seats"]
    });

    let bookedSeats = [];
    bookings.forEach(booking => {
      if (booking.seats && Array.isArray(booking.seats)) {
        bookedSeats.push(...booking.seats);
      }
    });

    res.json({ bookedSeats });
  } catch (err) {
    console.error("Error fetching booked seats:", err);
    res.status(500).json({ message: "Error fetching booked seats", error: err.message });
  }
};

// Get user's bookings
exports.getUserBookings = async (req, res) => {
  try {
    const userId = req.user.id;

    const bookings = await Booking.findAll({
      where: { userId },
      include: [
        {
          model: Bus,
          attributes: ["id", "name", "from", "to", "price"]
        }
      ]
    });

    res.json(bookings);
  } catch (err) {
    console.error("Error fetching user bookings:", err);
    res.status(500).json({ message: "Error fetching bookings", error: err.message });
  }
};

// Cancel booking
exports.cancelBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const userId = req.user.id;

    const booking = await Booking.findByPk(bookingId);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.userId !== userId) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    await booking.destroy();
    res.json({ message: "Booking cancelled successfully" });
  } catch (err) {
    console.error("Error cancelling booking:", err);
    res.status(500).json({ message: "Error cancelling booking", error: err.message });
  }
};

// Get all bookings (Admin)
exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.findAll({
      include: [
        {
          model: User,
          attributes: ["id", "name", "email"]
        },
        {
          model: Bus,
          attributes: ["id", "name", "from", "to", "price"]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(bookings);
  } catch (err) {
    console.error("Error fetching bookings:", err);
    res.status(500).json({ message: "Error fetching bookings", error: err.message });
  }
};

// Admin: Update booking status
exports.updateBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { status, paymentStatus } = req.body;

    const booking = await Booking.findByPk(bookingId);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (status) booking.status = status;
    if (paymentStatus) booking.paymentStatus = paymentStatus;

    await booking.save();
    res.json({ message: "Booking updated successfully", booking });
  } catch (err) {
    console.error("Error updating booking:", err);
    res.status(500).json({ message: "Error updating booking", error: err.message });
  }
};

// Admin: Cancel booking with refund
exports.adminCancelBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { refundAmount, reason } = req.body;

    const booking = await Booking.findByPk(bookingId, {
      include: [{ model: Bus, attributes: ["id", "name", "price"] }]
    });
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const seatCount = Array.isArray(booking.seats) ? booking.seats.length : 0;
    const busPrice = Number(booking.Bus?.price) || 0;
    const calculatedRefund = seatCount * busPrice;

    booking.status = 'cancelled';
    booking.paymentStatus = 'refunded';
    booking.refundAmount = refundAmount || calculatedRefund;

    await booking.save();
    res.json({ message: "Booking cancelled with refund", booking });
  } catch (err) {
    console.error("Error cancelling booking:", err);
    res.status(500).json({ message: "Error cancelling booking", error: err.message });
  }
};

// Get analytics data
exports.getAnalytics = async (req, res) => {
  try {
    const bookings = await Booking.findAll({
      include: [
        { model: Bus, attributes: ["id", "name", "from", "to", "price"] }
      ]
    });

    const totalRevenue = bookings.reduce((sum, b) => {
      const seatCount = Array.isArray(b.seats) ? b.seats.length : 0;
      return sum + (seatCount * Number(b.Bus.price));
    }, 0);

    const bookingsByStatus = {
      pending: bookings.filter(b => b.status === 'pending').length,
      confirmed: bookings.filter(b => b.status === 'confirmed').length,
      completed: bookings.filter(b => b.status === 'completed').length,
      cancelled: bookings.filter(b => b.status === 'cancelled').length,
    };

    const paymentsByStatus = {
      pending: bookings.filter(b => b.paymentStatus === 'pending').length,
      completed: bookings.filter(b => b.paymentStatus === 'completed').length,
      failed: bookings.filter(b => b.paymentStatus === 'failed').length,
      refunded: bookings.filter(b => b.paymentStatus === 'refunded').length,
    };

    res.json({
      totalRevenue,
      totalBookings: bookings.length,
      bookingsByStatus,
      paymentsByStatus,
      totalRefunded: bookings.reduce((sum, b) => sum + Number(b.refundAmount || 0), 0)
    });
  } catch (err) {
    console.error("Error fetching analytics:", err);
    res.status(500).json({ message: "Error fetching analytics", error: err.message });
  }
};
