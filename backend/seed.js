// This script adds sample bus data to the database
// Run this from the root directory with: node backend/seed.js

require("dotenv").config({ path: "./.env" });

const { sequelize, connectDB } = require("./configure/db");
const Bus = require("./models/Bus");

const seedBuses = async () => {
  try {
    await connectDB();

    // Clear existing buses
    await Bus.destroy({ where: {} });

    const buses = [
      {
        name: "Express Elite",
        from: "Mumbai",
        to: "Pune",
        price: 350,
      },
      {
        name: "Comfort Travels",
        from: "Mumbai",
        to: "Bangalore",
        price: 850,
      },
      {
        name: "City Connect",
        from: "Delhi",
        to: "Agra",
        price: 400,
      },
      {
        name: "Premium Journey",
        from: "Bangalore",
        to: "Chennai",
        price: 500,
      },
      {
        name: "Quick Ride",
        from: "Hyderabad",
        to: "Vijayawada",
        price: 300,
      },
      {
        name: "Highway Express",
        from: "Pune",
        to: "Goa",
        price: 600,
      },
      {
        name: "Morning Shuttle",
        from: "Kolkata",
        to: "Patna",
        price: 450,
      },
      {
        name: "Night Runner",
        from: "Jaipur",
        to: "Delhi",
        price: 350,
      }
    ];

    await Bus.bulkCreate(buses);
    console.log("✅ Sample buses added successfully!");
    console.log(`📊 Total buses added: ${buses.length}`);
    
    process.exit(0);
  } catch (err) {
    console.error("❌ Error seeding buses:", err);
    process.exit(1);
  }
};

seedBuses();
