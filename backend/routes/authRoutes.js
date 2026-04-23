const express = require("express");
const router = express.Router();
const { register, login, getUserProfile, updateProfile, changePassword, getAllUsers, deactivateUser, reactivateUser, getUserActivity } = require("../controllers/authcontroller");
const auth = require("../middleware/authMiddleware");

// Register
router.post("/register", register);

// Login
router.post("/login", login);

// Get user profile
router.get("/profile", auth, getUserProfile);

// Update profile
router.put("/profile", auth, updateProfile);

// Change password
router.put("/change-password", auth, changePassword);

// Get all users (Admin)
router.get("/users", auth, getAllUsers);

// Admin: Deactivate user
router.put("/users/:userId/deactivate", auth, deactivateUser);

// Admin: Reactivate user
router.put("/users/:userId/reactivate", auth, reactivateUser);

// Get user activity
router.get("/users/:userId/activity", auth, getUserActivity);

module.exports = router;