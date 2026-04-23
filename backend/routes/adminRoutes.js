const express = require("express");
const router = express.Router();
const {
  getAllMaintenance,
  scheduleMaintenance,
  updateMaintenanceStatus,
  updateBus,
  getAllSettings,
  updateSetting,
  getDashboardStats,
  exportBookingsCSV,
  exportUsersCSV
} = require("../controllers/adminController");
const auth = require("../middleware/authMiddleware");

// Maintenance routes
router.get("/maintenance", auth, getAllMaintenance);
router.post("/maintenance", auth, scheduleMaintenance);
router.put("/maintenance/:maintenanceId", auth, updateMaintenanceStatus);

// Bus routes
router.put("/buses/:busId", auth, updateBus);

// Settings routes
router.get("/settings", auth, getAllSettings);
router.put("/settings", auth, updateSetting);

// Dashboard stats
router.get("/stats", auth, getDashboardStats);

// Export routes
router.get("/export/bookings", auth, exportBookingsCSV);
router.get("/export/users", auth, exportUsersCSV);

module.exports = router;
