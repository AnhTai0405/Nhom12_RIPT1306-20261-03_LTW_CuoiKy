
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const connectDB = require("../config/db");
const User = require("../models/User");
const Building = require("../models/Building");
const Room = require("../models/Room");
const Contract = require("../models/Contract");

async function seedTenantTest() {
  try {
    if (process.env.NODE_ENV !== "development") {
      throw new Error("Chỉ được seed trong môi trường development");
    }

    await connectDB();

    const allowedDatabases = [
      "boarding_house",
      "boarding_house_dev_a",
    ];

    if (!allowedDatabases.includes(mongoose.connection.name)) {
      throw new Error("Database không được phép seed");
    }

    const ownerA = await User.findOne({
      email: "owner@example.com",
      role: "owner",
      isActive: true,
    });

    const tenantA = await User.findOne({
      email: "tenant@example.com",
      role: "tenant",
      isActive: true,
    });

    if (!ownerA || !tenantA) {
      throw new Error("Hãy chạy seedUsers.js trước");
    }

    const password = await bcrypt.hash("A2DemoTest@2026", 12);

    const ownerB = await User.findOneAndUpdate(
      { email: "a2-owner-b@example.com" },
      {
        $setOnInsert: {
          fullName: "Chủ trọ Test B",
          password,
          role: "owner",
          isActive: true,
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    const tenantB = await User.findOneAndUpdate(
      { email: "a2-tenant-b@example.com" },
      {
        $setOnInsert: {
          fullName: "Người thuê Test B",
          password,
          role: "tenant",
          isActive: true,
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    const tenantC = await User.findOneAndUpdate(
      { email: "a2-tenant-c@example.com" },
      {
        $setOnInsert: {
          fullName: "Người thuê Test C",
          password,
          role: "tenant",
          isActive: true,
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    const buildingA = await Building.findOneAndUpdate(
      {
        ownerId: ownerA._id,
        name: "A2 TEST - Dãy trọ A",
      },
      {
        $setOnInsert: {
          address: "Hà Đông, Hà Nội",
          electricityPrice: 3500,
          waterPrice: 20000,
          isActive: true,
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    const buildingB = await Building.findOneAndUpdate(
      {
        ownerId: ownerB._id,
        name: "A2 TEST - Dãy trọ B",
      },
      {
        $setOnInsert: {
          address: "Thanh Xuân, Hà Nội",
          electricityPrice: 3800,
          waterPrice: 22000,
          isActive: true,
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    async function createRoom(building, roomNumber, price) {
      return Room.findOneAndUpdate(
        {
          buildingId: building._id,
          roomNumber,
        },
        {
          $setOnInsert: {
            floor: 1,
            area: 25,
            price,
            maxOccupants: 2,
            status: "occupied",
          },
        },
        { upsert: true, new: true, runValidators: true }
      );
    }

    const roomA1 = await createRoom(buildingA, "A101", 2500000);
    const roomA2 = await createRoom(buildingA, "A102", 2800000);
    const roomB1 = await createRoom(buildingB, "B101", 3000000);

    async function createContract(owner, tenant, room) {
      const startDate = new Date();
      const endDate = new Date(startDate);
      endDate.setFullYear(endDate.getFullYear() + 1);

      return Contract.findOneAndUpdate(
        {
          ownerId: owner._id,
          tenantId: tenant._id,
          roomId: room._id,
          note: "A2 TEST CONTRACT",
        },
        {
          $setOnInsert: {
            startDate,
            endDate,
            monthlyRent: room.price,
            deposit: room.price,
            status: "active",
          },
        },
        { upsert: true, new: true, runValidators: true }
      );
    }

    await createContract(ownerA, tenantA, roomA1);
    await createContract(ownerA, tenantB, roomA2);
    await createContract(ownerB, tenantC, roomB1);

    console.log("Owner A ID:", ownerA._id.toString());
    console.log("Owner B ID:", ownerB._id.toString());
    console.log("Tenant A ID:", tenantA._id.toString());
    console.log("Tenant B ID:", tenantB._id.toString());
    console.log("Tenant C ID:", tenantC._id.toString());

    console.log("SEED TENANT TEST SUCCESS");
  } catch (error) {
    console.error("Seed error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedTenantTest();
