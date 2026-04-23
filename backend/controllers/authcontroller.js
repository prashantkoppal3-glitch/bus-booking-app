const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Register user
exports.register = async (req, res) => {
  try {
    console.log("✅ Register endpoint hit");
    console.log("📋 Request body:", req.body);
    
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      console.log("❌ Missing fields");
      return res.status(400).json({ message: "All fields required" });
    }

    console.log("🔍 Checking if user exists...");
    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      console.log("❌ User already exists");
      return res.status(400).json({ message: "Email already registered" });
    }

    console.log("🔐 Hashing password...");
    // Hash password
    const hashed = await bcrypt.hash(password, 10);

    console.log("💾 Creating user in database...");
    // Create user
    const user = await User.create({ name, email, password: hashed });

    console.log("✅ User created successfully");
    res.json({ message: "User Registered", user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    console.error("❌ Register error:", err);
    console.error("📍 Error stack:", err.stack);
    res.status(500).json({ message: "Registration failed", error: err.message });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    // Find user
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Wrong password" });
    }

    // Generate token
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({ 
      message: "Login successful",
      token,
      user: { id: user.id, name: user.name, email: user.email }
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Login failed", error: err.message });
  }
};

// Get user profile
exports.getUserProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findByPk(userId, {
      attributes: { exclude: ["password"] }
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (err) {
    console.error("Error fetching profile:", err);
    res.status(500).json({ message: "Error fetching profile", error: err.message });
  }
};

// Update user profile
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, email } = req.body;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await user.update({ name, email });

    res.json({ 
      message: "Profile updated successfully",
      user: { id: user.id, name: user.name, email: user.email }
    });
  } catch (err) {
    console.error("Error updating profile:", err);
    res.status(500).json({ message: "Error updating profile", error: err.message });
  }
};

// Change password
exports.changePassword = async (req, res) => {
  try {
    const userId = req.user.id;
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ message: "Old and new password required" });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Verify old password
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Old password is incorrect" });
    }

    // Hash new password and update
    const hashed = await bcrypt.hash(newPassword, 10);
    await user.update({ password: hashed });

    res.json({ message: "Password changed successfully" });
  } catch (err) {
    console.error("Error changing password:", err);
    res.status(500).json({ message: "Error changing password", error: err.message });
  }
};

// Get all users (Admin)
exports.getAllUsers = async (req, res) => {
  try {
    const Booking = require("../models/Booking");
    const users = await User.findAll({
      attributes: { exclude: ["password"] },
      include: [{
        model: Booking,
        attributes: ['id'],
        required: false,
        duplicating: false
      }],
      distinct: true,
      order: [['createdAt', 'DESC']]
    });

    // Format response with booking count
    const formattedUsers = users.map(u => {
      const bookings = u.Bookings || [];
      return {
        ...u.toJSON(),
        bookingCount: bookings.length
      };
    });

    res.json(formattedUsers);
  } catch (err) {
    console.error("Error fetching users:", err);
    res.status(500).json({ message: "Error fetching users", error: err.message });
  }
};

// Admin: Deactivate user
exports.deactivateUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await user.update({ isActive: false });
    res.json({ message: "User deactivated successfully", user });
  } catch (err) {
    console.error("Error deactivating user:", err);
    res.status(500).json({ message: "Error deactivating user", error: err.message });
  }
};

// Admin: Reactivate user
exports.reactivateUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await user.update({ isActive: true });
    res.json({ message: "User reactivated successfully", user });
  } catch (err) {
    console.error("Error reactivating user:", err);
    res.status(500).json({ message: "Error reactivating user", error: err.message });
  }
};

// Get user activity
exports.getUserActivity = async (req, res) => {
  try {
    const { userId } = req.params;
    const Booking = require("../models/Booking");
    const Bus = require("../models/Bus");

    const userBookings = await Booking.findAll({
      where: { userId },
      include: [{ model: Bus, attributes: ["name", "from", "to", "price"] }],
      order: [['createdAt', 'DESC']]
    });

    const user = await User.findByPk(userId, {
      attributes: { exclude: ["password"] }
    });

    res.json({
      user,
      bookings: userBookings,
      totalBookings: userBookings.length,
      totalSpent: userBookings.reduce((sum, b) => {
        const seatCount = Array.isArray(b.seats) ? b.seats.length : 0;
        return sum + (seatCount * Number(b.Bus.price));
      }, 0)
    });
  } catch (err) {
    console.error("Error fetching user activity:", err);
    res.status(500).json({ message: "Error fetching user activity", error: err.message });
  }
};
        