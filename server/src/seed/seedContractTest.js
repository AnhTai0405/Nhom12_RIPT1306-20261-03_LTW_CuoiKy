
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User");
const Building = require("../models/Building");
const Room = require("../models/Room");

async function seedContractTest() {
  try {
    if (process.env.NODE_ENV !== "development") {
      throw new Error("Chỉ được chạy trong development");
    }

    await connectDB();

    if (
      !["boarding_house", "boarding_house_dev_a"].includes(
        mongoose.connection.name
      )
    ) {
      throw new Error("Database không được phép seed");
    }

    const owner = await User.findOne({
      email: "owner@example.com",
      role: "owner",
    });

    if (!owner) {
      throw new Error("Không tìm thấy Owner");
    }

    const building = await Building.findOne({
      ownerId: owner._id,
      name: "A2 TEST - Dãy trọ A",
      isActive: true,
    });

    if (!building) {
      throw new Error("Hãy chạy seedTenantTest.js trước");
    }

    const suffix = Date.now();

    const tenant = await User.create({
      fullName: "Người thuê Test hợp đồng",
      email: `contract-test-${suffix}@example.com`,
      password: await bcrypt.hash("A2DemoTest@2026", 12),
      role: "tenant",
      isActive: true,
    });

    const room = await Room.create({
      buildingId: building._id,
      roomNumber: `TEST-${suffix}`,
      floor: 1,
      area: 28,
      price: 3200000,
      maxOccupants: 2,
      status: "available",
    });

    console.log("Room ID:", room._id.toString());
    console.log("Tenant ID:", tenant._id.toString());
    console.log("Room status:", room.status);
    console.log("SEED CONTRACT TEST SUCCESS");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedContractTest();
