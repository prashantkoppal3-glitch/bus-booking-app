const express = require("express");
const router = express.Router();
const { getAllBuses, getBusById, addBus, updateBus, deleteBus } = require("../controllers/busController");
const auth = require("../middleware/authMiddleware");

// Get all buses
router.get("/", getAllBuses);

// Get bus by ID
router.get("/:id", getBusById);

// Add bus (Admin)
router.post("/", auth, addBus);

// Update bus (Admin)
router.put("/:id", auth, updateBus);

// Delete bus (Admin)
router.delete("/:id", auth, deleteBus);

module.exports = router;