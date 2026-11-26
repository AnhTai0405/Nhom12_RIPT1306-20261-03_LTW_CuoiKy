
require("dotenv").config();

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const databaseName = `boarding_house_test_${randomUUID()
  .replace(/-/g, "")
  .slice(0, 16)}`;

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = randomUUID() + randomUUID();
process.env.JWT_EXPIRES_IN = "1d";

const app = require("../src/app");
const User = require("../src/models/User");
const Building = require("../src/models/Building");
const Room = require("../src/models/Room");
const Contract = require("../src/models/Contract");
const Invoice = require("../src/models/Invoice");
const MeterReading = require("../src/models/MeterReading");

test("Meter Reading Management API", async (t) => {
  let server;
  let baseUrl;

  const uri =
    process.env.MONGO_URI ||
    process.env.MONGODB_URI ||
    process.env.MONGODB_URL ||
    process.env.MONGO_URL;

  assert.ok(uri, "Missing MongoDB connection URI");

  t.after(async () => {
    try {
      if (server) {
        await new Promise((resolve) =>
          server.close(resolve)
        );
      }

      if (
        mongoose.connection.readyState === 1 &&
        mongoose.connection.name === databaseName &&
        /^boarding_house_test_[a-f0-9]{16}$/.test(
          databaseName
        )
      ) {
        await mongoose.connection.dropDatabase();
      }
    } finally {
      await mongoose.disconnect();
    }
  });

  await mongoose.connect(uri, {
    dbName: databaseName,
  });

  assert.equal(
    mongoose.connection.name,
    databaseName
  );

  for (const Model of [
    User,
    Building,
    Room,
    Contract,
    Invoice,
    MeterReading,
  ]) {
    await Model.init();
  }

  await new Promise((resolve, reject) => {
    server = app.listen(0, "127.0.0.1", resolve);
    server.once("error", reject);
  });

  baseUrl =
    `http://127.0.0.1:${server.address().port}/api`;

  const password = await bcrypt.hash(
    "MeterTest@2026",
    10
  );

  const owner = await User.create({
    fullName: "Meter Test Owner A",
    email: "meter-owner-a@example.com",
    password,
    role: "owner",
  });

  const ownerB = await User.create({
    fullName: "Meter Test Owner B",
    email: "meter-owner-b@example.com",
    password,
    role: "owner",
  });

  const tenant = await User.create({
    fullName: "Meter Test Tenant",
    email: "meter-tenant@example.com",
    password,
    role: "tenant",
  });

  const signToken = (user) =>
    jwt.sign(
      { id: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

  const ownerToken = signToken(owner);
  const ownerBToken = signToken(ownerB);
  const tenantToken = signToken(tenant);

  const building = await Building.create({
    ownerId: owner._id,
    name: "Meter Test Building A",
    address: "Test Address A",
    electricityPrice: 3500,
    waterPrice: 20000,
  });

  const buildingB = await Building.create({
    ownerId: ownerB._id,
    name: "Meter Test Building B",
    address: "Test Address B",
  });

  const createRoom = (buildingId, roomNumber) =>
    Room.create({
      buildingId,
      roomNumber,
      area: 25,
      price: 2500000,
      status: "available",
    });

  const room = await createRoom(
    building._id,
    "A101"
  );

  const room2 = await createRoom(
    building._id,
    "A102"
  );

  const room3 = await createRoom(
    building._id,
    "A103"
  );

  const foreignRoom = await createRoom(
    buildingB._id,
    "B101"
  );

  const roomId = room._id.toString();
  const room2Id = room2._id.toString();
  const room3Id = room3._id.toString();
  const foreignRoomId = foreignRoom._id.toString();

  const request = async (
    path,
    method = "GET",
    body,
    token = ownerToken
  ) => {
    const headers = {
      "Content-Type": "application/json",
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(
      `${baseUrl}${path}`,
      {
        method,
        headers,
        body:
          body === undefined
            ? undefined
            : JSON.stringify(body),
      }
    );

    return {
      status: response.status,
      data: await response.json(),
    };
  };

  const sample = {
    roomId,
    month: 11,
    year: 2026,
    electricityOld: 100,
    electricityNew: 250,
    waterOld: 20,
    waterNew: 32,
    note: "Meter test",
  };

  const bulkItem = (id) => ({
    roomId: id,
    electricityOld: 0,
    electricityNew: 100,
    waterOld: 0,
    waterNew: 10,
    note: "Bulk test",
  });

  let readingId;

  await t.test("TC01 - Health check", async () => {
    const result = await request("/health");

    assert.equal(result.status, 200);
  });

  await t.test("TC02 - Missing token", async () => {
    const result = await request(
      "/meter-readings",
      "GET",
      undefined,
      null
    );

    assert.equal(result.status, 401);
  });

  await t.test("TC03 - Invalid token", async () => {
    const result = await request(
      "/meter-readings",
      "GET",
      undefined,
      "invalid-token"
    );

    assert.equal(result.status, 401);
  });

  await t.test("TC04 - Tenant forbidden", async () => {
    const result = await request(
      "/meter-readings",
      "GET",
      undefined,
      tenantToken
    );

    assert.equal(result.status, 403);
  });

  await t.test("TC05 - Initial reading list", async () => {
    const result = await request("/meter-readings");

    assert.equal(result.status, 200);
    assert.equal(result.data.data.length, 0);
  });

  await t.test("TC06 - Owner room options", async () => {
    const result = await request(
      "/meter-readings/options?month=11&year=2026"
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.data.rooms.length, 3);

    assert.ok(
      !result.data.data.rooms.some(
        (item) => item._id === foreignRoomId
      )
    );
  });

  await t.test("TC07 - Invalid month", async () => {
    const result = await request(
      "/meter-readings/options?month=13&year=2026"
    );

    assert.equal(result.status, 400);
  });

  await t.test("TC08 - Create reading", async () => {
    const result = await request(
      "/meter-readings",
      "POST",
      sample
    );

    assert.equal(result.status, 201);
    assert.equal(result.data.success, true);
    assert.equal(result.data.data.electricityUsage, 150);
    assert.equal(result.data.data.waterUsage, 12);

    readingId = result.data.data._id;
    assert.ok(readingId);
  });

  await t.test("TC09 - Reading detail", async () => {
    const result = await request(
      `/meter-readings/${readingId}`
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.data._id, readingId);
  });

  await t.test("TC10 - Duplicate period", async () => {
    const result = await request(
      "/meter-readings",
      "POST",
      sample
    );

    assert.equal(result.status, 409);
  });

  await t.test("TC11 - Invalid electricity", async () => {
    const result = await request(
      "/meter-readings",
      "POST",
      {
        ...sample,
        electricityNew: 50,
      }
    );

    assert.equal(result.status, 400);
  });

  await t.test("TC12 - Invalid water", async () => {
    const result = await request(
      "/meter-readings",
      "POST",
      {
        ...sample,
        waterNew: 5,
      }
    );

    assert.equal(result.status, 400);
  });

  await t.test("TC13 - Negative reading", async () => {
    const result = await request(
      "/meter-readings",
      "POST",
      {
        ...sample,
        electricityOld: -1,
      }
    );

    assert.equal(result.status, 400);
  });

  await t.test("TC14 - Foreign room rejected", async () => {
    const result = await request(
      "/meter-readings",
      "POST",
      {
        ...sample,
        roomId: foreignRoomId,
      }
    );

    assert.equal(result.status, 404);
  });

  await t.test("TC15 - Cross-owner detail isolation", async () => {
    const result = await request(
      `/meter-readings/${readingId}`,
      "GET",
      undefined,
      ownerBToken
    );

    assert.equal(result.status, 404);
  });

  await t.test("TC16 - Cross-owner list isolation", async () => {
    const result = await request(
      "/meter-readings",
      "GET",
      undefined,
      ownerBToken
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.data.length, 0);
  });

  await t.test("TC17 - Update reading", async () => {
    const result = await request(
      `/meter-readings/${readingId}`,
      "PUT",
      {
        electricityNew: 300,
        waterNew: 35,
      }
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.data.electricityUsage, 200);
    assert.equal(result.data.data.waterUsage, 15);
  });

  await t.test("TC18 - Immutable room ID", async () => {
    const result = await request(
      `/meter-readings/${readingId}`,
      "PUT",
      { roomId: foreignRoomId }
    );

    assert.equal(result.status, 400);
  });

  await t.test("TC19 - Previous reading suggestion", async () => {
    const result = await request(
      "/meter-readings/options?month=12&year=2026"
    );

    assert.equal(result.status, 200);

    const selected = result.data.data.rooms.find(
      (item) => item._id === roomId
    );

    assert.equal(selected.electricityOld, 300);
    assert.equal(selected.waterOld, 35);
  });

  await t.test("TC20 - Invalid period continuity", async () => {
    const result = await request(
      "/meter-readings",
      "POST",
      {
        ...sample,
        month: 12,
        electricityOld: 200,
        electricityNew: 450,
        waterOld: 35,
        waterNew: 45,
      }
    );

    assert.equal(result.status, 409);
  });

  await t.test("TC21 - Valid next period", async () => {
    const result = await request(
      "/meter-readings",
      "POST",
      {
        ...sample,
        month: 12,
        electricityOld: 300,
        electricityNew: 450,
        waterOld: 35,
        waterNew: 45,
      }
    );

    assert.equal(result.status, 201);
  });

  await t.test("TC22 - Protect next period consistency", async () => {
    const result = await request(
      `/meter-readings/${readingId}`,
      "PUT",
      { electricityNew: 310 }
    );

    assert.equal(result.status, 409);
  });

  const bulkBody = {
    month: 11,
    year: 2026,
    readings: [
      bulkItem(room2Id),
      bulkItem(room3Id),
    ],
  };

  await t.test("TC23 - Bulk create", async () => {
    const result = await request(
      "/meter-readings/bulk",
      "POST",
      bulkBody
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.data.created, 2);
    assert.equal(result.data.data.updated, 0);
    assert.equal(
      result.data.data.totalElectricityUsage,
      200
    );
    assert.equal(
      result.data.data.totalWaterUsage,
      20
    );
  });

  await t.test("TC24 - Bulk update", async () => {
    const result = await request(
      "/meter-readings/bulk",
      "POST",
      bulkBody
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.data.created, 0);
    assert.equal(result.data.data.updated, 2);
  });

  await t.test("TC25 - Duplicate bulk room", async () => {
    const result = await request(
      "/meter-readings/bulk",
      "POST",
      {
        ...bulkBody,
        readings: [
          bulkItem(room2Id),
          bulkItem(room2Id),
        ],
      }
    );

    assert.equal(result.status, 400);
  });

  await t.test("TC26 - Bulk validation atomicity", async () => {
    const result = await request(
      "/meter-readings/bulk",
      "POST",
      {
        ...bulkBody,
        readings: [
          {
            ...bulkItem(room2Id),
            note: "Must not save",
          },
          {
            ...bulkItem(room3Id),
            electricityNew: -1,
          },
        ],
      }
    );

    assert.equal(result.status, 400);

    const saved = await MeterReading.findOne({
      roomId: room2._id,
      month: 11,
      year: 2026,
    });

    assert.equal(saved.note, "Bulk test");
  });

  await t.test("TC27 - Foreign room in bulk", async () => {
    const result = await request(
      "/meter-readings/bulk",
      "POST",
      {
        ...bulkBody,
        readings: [
          bulkItem(room2Id),
          bulkItem(foreignRoomId),
        ],
      }
    );

    assert.equal(result.status, 404);
  });

  const contract = await Contract.create({
    roomId: room._id,
    tenantId: tenant._id,
    ownerId: owner._id,
    startDate: new Date("2026-01-01"),
    endDate: new Date("2027-01-01"),
    monthlyRent: 2500000,
    status: "active",
  });

  await Invoice.create({
    contractId: contract._id,
    roomId: room._id,
    tenantId: tenant._id,
    month: 11,
    year: 2026,
    roomFee: 2500000,
    electricityFee: 700000,
    waterFee: 300000,
    totalAmount: 3500000,
    dueDate: new Date("2026-12-05"),
    status: "unpaid",
  });

  await t.test("TC28 - Invoice locks reading", async () => {
    const result = await request(
      `/meter-readings/${readingId}`,
      "PUT",
      { note: "Locked invoice test" }
    );

    assert.equal(result.status, 409);
  });

  await t.test("TC29 - Bulk invoice lock", async () => {
    const result = await request(
      "/meter-readings/bulk",
      "POST",
      {
        month: 11,
        year: 2026,
        readings: [
          {
            ...sample,
            electricityNew: 300,
            waterNew: 35,
          },
          {
            ...bulkItem(room2Id),
            note: "Must not save",
          },
        ],
      }
    );

    assert.equal(result.status, 409);

    const saved = await MeterReading.findOne({
      roomId: room2._id,
      month: 11,
      year: 2026,
    });

    assert.equal(saved.note, "Bulk test");
  });

  await t.test("TC30 - Filter by period", async () => {
    const result = await request(
      "/meter-readings?month=11&year=2026"
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.data.length, 3);

    assert.ok(
      result.data.data.every(
        (item) =>
          item.month === 11 &&
          item.year === 2026
      )
    );
  });

  await t.test("TC31 - Tenant bulk forbidden", async () => {
    const result = await request(
      "/meter-readings/bulk",
      "POST",
      bulkBody,
      tenantToken
    );

    assert.equal(result.status, 403);
  });

  await t.test("TC32 - Cross-owner update isolation", async () => {
    const result = await request(
      `/meter-readings/${readingId}`,
      "PUT",
      { note: "Forbidden update" },
      ownerBToken
    );

    assert.equal(result.status, 404);
  });

  await t.test("TC33 - Concurrent duplicate creation", async () => {
    const body = {
      ...sample,
      roomId: room2Id,
      month: 12,
      electricityOld: 100,
      electricityNew: 200,
      waterOld: 10,
      waterNew: 20,
    };

    const results = await Promise.all([
      request("/meter-readings", "POST", body),
      request("/meter-readings", "POST", body),
    ]);

    const statuses = results
      .map((item) => item.status)
      .sort((a, b) => a - b);

    assert.deepEqual(statuses, [201, 409]);

    const count = await MeterReading.countDocuments({
      roomId: room2._id,
      month: 12,
      year: 2026,
    });

    assert.equal(count, 1);
  });

  await t.test("TC34 - Final database consistency", async () => {
    const readings = await MeterReading.find()
      .sort({ roomId: 1, year: 1, month: 1 })
      .lean();

    const previous = new Map();

    for (const reading of readings) {
      assert.ok(
        reading.electricityNew >= reading.electricityOld
      );

      assert.ok(
        reading.waterNew >= reading.waterOld
      );

      const id = reading.roomId.toString();
      const last = previous.get(id);

      if (last) {
        assert.equal(
          reading.electricityOld,
          last.electricityNew
        );

        assert.equal(
          reading.waterOld,
          last.waterNew
        );
      }

      previous.set(id, reading);
    }

    assert.equal(readings.length, 5);
  });
});
