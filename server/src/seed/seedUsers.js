
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User");

const testUsers = [
  {
    fullName: "Chủ trọ Test",
    email: "owner@example.com",
    password: "OwnerTest@2026",
    role: "owner",
  },
  {
    fullName: "Người thuê Test",
    email: "tenant@example.com",
    password: "TenantTest@2026",
    role: "tenant",
  },
];

const seedUsers = async () => {
  try {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Không được seed trên production");
    }

    await connectDB();

    const allowedDatabases = [
      "boarding_house",
      "boarding_house_dev_b",
      "boarding_house_dev_c",
      "boarding_house_rental_test",
    ];

    if (!allowedDatabases.includes(mongoose.connection.name)) {
      throw new Error("Database không được phép seed");
    }

    for (const data of testUsers) {
      const existingUser = await User.findOne({
        email: data.email,
      }).select("+password");

      if (existingUser) {
        const validPassword = await bcrypt.compare(
          data.password,
          existingUser.password
        );

        if (
          validPassword &&
          existingUser.role === data.role &&
          existingUser.isActive
        ) {
          console.log(`Already exists: ${data.email}`);
        } else {
          console.warn(`Account conflict: ${data.email}`);
          process.exitCode = 1;
        }

        continue;
      }

      const hashedPassword = await bcrypt.hash(
        data.password,
        12
      );

      await User.create({
        fullName: data.fullName,
        email: data.email,
        password: hashedPassword,
        role: data.role,
        isActive: true,
      });

      console.log(`Created: ${data.email}`);
    }

    if (!process.exitCode) {
      console.log("SEED USERS SUCCESS");
    }
  } catch (error) {
    console.error("SEED USERS FAILED:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedUsers();
