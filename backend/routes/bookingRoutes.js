const express = require("express");
const router = express.Router();
const { createBooking, getBookedSeats, getUserBookings, cancelBooking, getAllBookings, updateBookingStatus, adminCancelBooking, getAnalytics } = require("../controllers/bookingController");
const auth = require("../middleware/authMiddleware");

// Create booking
router.post("/", auth, createBooking);

// Get booked seats for a bus
router.get("/bus/:busId", getBookedSeats);

// Get user's bookings
router.get("/user/bookings", auth, getUserBookings);

// Get analytics (must come before other :bookingId routes)
router.get("/admin/analytics", auth, getAnalytics);

// Admin: Update booking status
router.put("/:bookingId/status", auth, updateBookingStatus);

// Admin: Cancel booking with refund
router.post("/:bookingId/cancel-with-refund", auth, adminCancelBooking);

// Cancel booking
router.delete("/:bookingId", auth, cancelBooking);

// Get all bookings (Admin) - must come last
router.get("/", auth, getAllBookings);

module.exports = router;