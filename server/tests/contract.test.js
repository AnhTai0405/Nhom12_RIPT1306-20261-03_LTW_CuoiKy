
require("dotenv").config();

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("../src/models/User");
const Building = require("../src/models/Building");
const Room = require("../src/models/Room");
const Contract = require("../src/models/Contract");

const suffix = randomUUID().replace(/-/g, "");
const databaseName = `boarding_house_test_${suffix.slice(0, 16)}`;

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = randomUUID() + randomUUID();
process.env.JWT_EXPIRES_IN = "1d";

const app = require("../src/app");

let server;
let baseUrl;
let owner;
let tenant;
let tenantB;
let building;
let room;
let roomB;
let ownerToken;
let tenantToken;
let contractId;
let contractBId;

const password = "ContractTest@2026";

const startDate = new Date(
  Date.now() - 86400000
).toISOString();

const endDate = new Date(
  Date.now() + 365 * 86400000
).toISOString();

const renewedEndDate = new Date(
  Date.now() + 545 * 86400000
).toISOString();

async function request(
  path,
  method = "GET",
  body,
  token
) {
  const headers = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body:
      body === undefined
        ? undefined
        : JSON.stringify(body),
    signal: AbortSignal.timeout(20000),
  });

  return {
    status: response.status,
    data: await response.json(),
  };
}

function assertSuccess(result, status = 200) {
  assert.equal(
    result.status,
    status,
    JSON.stringify(result.data)
  );

  assert.equal(result.data.success, true);
}

function assertError(result, status) {
  assert.equal(
    result.status,
    status,
    JSON.stringify(result.data)
  );

  assert.equal(result.data.success, false);
}

function createBody(overrides = {}) {
  return {
    roomId: room._id.toString(),
    tenantEmail: tenant.email,
    startDate,
    endDate,
    monthlyRent: 3200000,
    deposit: 3200000,
    note: "Automated contract test",
    ...overrides,
  };
}

test("Contract Management API", async (t) => {
  t.after(async () => {
    try {
      if (server) {
        await new Promise((resolve, reject) => {
          server.close((error) => {
            if (error) reject(error);
            else resolve();
          });

          server.closeAllConnections?.();
        });
      }
    } finally {
      try {
        if (
          mongoose.connection.readyState === 1 &&
          mongoose.connection.name === databaseName &&
          databaseName.startsWith("boarding_house_test_")
        ) {
          await mongoose.connection.dropDatabase();
        }
      } finally {
        await mongoose.disconnect();
      }
    }
  });

  assert.ok(
    process.env.MONGODB_URI,
    "MONGODB_URI is missing"
  );

  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: databaseName,
    serverSelectionTimeoutMS: 10000,
  });

  assert.equal(
    mongoose.connection.name,
    databaseName
  );

  await Promise.all([
    User.init(),
    Building.init(),
    Room.init(),
    Contract.init(),
  ]);

  const hashedPassword = await bcrypt.hash(password, 12);

  owner = await User.create({
    fullName: "Contract Test Owner",
    email: `owner-${suffix}@example.com`,
    password: hashedPassword,
    role: "owner",
    isActive: true,
  });

  tenant = await User.create({
    fullName: "Contract Test Tenant A",
    email: `tenant-a-${suffix}@example.com`,
    password: hashedPassword,
    role: "tenant",
    isActive: true,
  });

  tenantB = await User.create({
    fullName: "Contract Test Tenant B",
    email: `tenant-b-${suffix}@example.com`,
    password: hashedPassword,
    role: "tenant",
    isActive: true,
  });

  building = await Building.create({
    ownerId: owner._id,
    name: "Contract Test Building",
    address: "Ha Dong, Ha Noi",
    electricityPrice: 3500,
    waterPrice: 20000,
    isActive: true,
  });

  room = await Room.create({
    buildingId: building._id,
    roomNumber: `TEST-A-${suffix}`,
    floor: 1,
    area: 28,
    price: 3200000,
    maxOccupants: 2,
    status: "available",
  });

  roomB = await Room.create({
    buildingId: building._id,
    roomNumber: `TEST-B-${suffix}`,
    floor: 1,
    area: 30,
    price: 3500000,
    maxOccupants: 2,
    status: "available",
  });

  await new Promise((resolve, reject) => {
    server = app.listen(0, "127.0.0.1", resolve);
    server.once("error", reject);
  });

  baseUrl = `http://127.0.0.1:${server.address().port}/api`;

  await t.test("TC01 - Owner login", async () => {
    const result = await request(
      "/auth/login",
      "POST",
      {
        email: owner.email,
        password,
      }
    );

    assertSuccess(result);
    assert.equal(result.data.user.role, "owner");
    assert.ok(result.data.token);

    ownerToken = result.data.token;
  });

  await t.test("TC02 - Tenant login", async () => {
    const result = await request(
      "/auth/login",
      "POST",
      {
        email: tenant.email,
        password,
      }
    );

    assertSuccess(result);
    assert.equal(result.data.user.role, "tenant");
    assert.ok(result.data.token);

    tenantToken = result.data.token;
  });

  await t.test("TC03 - Contract list", async () => {
    const result = await request(
      "/contracts",
      "GET",
      undefined,
      ownerToken
    );

    assertSuccess(result);
    assert.ok(Array.isArray(result.data.data));
    assert.equal(result.data.data.length, 0);
  });

  await t.test("TC04 - Missing token", async () => {
    const result = await request("/contracts");

    assertError(result, 401);
  });

  await t.test("TC05 - Invalid token", async () => {
    const result = await request(
      "/contracts",
      "GET",
      undefined,
      "invalid-token"
    );

    assertError(result, 401);
  });

  await t.test("TC06 - Tenant forbidden", async () => {
    assert.ok(tenantToken);

    const result = await request(
      "/contracts",
      "GET",
      undefined,
      tenantToken
    );

    assertError(result, 403);
  });

  await t.test("TC07 - Available room options", async () => {
    const result = await request(
      "/contracts/options",
      "GET",
      undefined,
      ownerToken
    );

    assertSuccess(result);

    const ids = result.data.data.rooms.map(
      (item) => item._id
    );

    assert.ok(ids.includes(room._id.toString()));
    assert.ok(ids.includes(roomB._id.toString()));
  });

  await t.test("TC08 - Create contract by email", async () => {
    const result = await request(
      "/contracts",
      "POST",
      createBody(),
      ownerToken
    );

    assertSuccess(result, 201);
    assert.equal(result.data.data.status, "active");

    assert.equal(
      result.data.data.tenantId,
      tenant._id.toString()
    );

    contractId = result.data.data._id;

    const updatedRoom = await Room.findById(room._id);

    assert.equal(updatedRoom.status, "occupied");
  });

  await t.test("TC09 - Create contract by tenant ID", async () => {
    const body = createBody({
      roomId: roomB._id.toString(),
      tenantId: tenantB._id.toString(),
    });

    delete body.tenantEmail;

    const result = await request(
      "/contracts",
      "POST",
      body,
      ownerToken
    );

    assertSuccess(result, 201);

    assert.equal(
      result.data.data.tenantId,
      tenantB._id.toString()
    );

    contractBId = result.data.data._id;

    const updatedRoom = await Room.findById(roomB._id);

    assert.equal(updatedRoom.status, "occupied");
  });

  await t.test("TC10 - Contract detail", async () => {
    assert.ok(contractId);

    const result = await request(
      `/contracts/${contractId}`,
      "GET",
      undefined,
      ownerToken
    );

    assertSuccess(result);

    const data = result.data.data;

    assert.equal(data._id, contractId);
    assert.equal(data.status, "active");
    assert.equal(data.tenantId.email, tenant.email);

    assert.equal(
      data.roomId._id,
      room._id.toString()
    );

    assert.equal(
      data.roomId.status,
      "occupied"
    );

    assert.equal(data.tenantId.password, undefined);
  });

  await t.test("TC11 - Invalid contract ID", async () => {
    const result = await request(
      "/contracts/123",
      "GET",
      undefined,
      ownerToken
    );

    assertError(result, 400);
  });

  await t.test("TC12 - Contract not found", async () => {
    const missingId =
      new mongoose.Types.ObjectId().toString();

    const result = await request(
      `/contracts/${missingId}`,
      "GET",
      undefined,
      ownerToken
    );

    assertError(result, 404);
  });

  await t.test("TC13 - Duplicate room contract", async () => {
    const result = await request(
      "/contracts",
      "POST",
      createBody(),
      ownerToken
    );

    assertError(result, 409);

    const count = await Contract.countDocuments({
      roomId: room._id,
      status: "active",
    });

    assert.equal(count, 1);
  });

  await t.test("TC14 - Tenant email not found", async () => {
    const result = await request(
      "/contracts",
      "POST",
      createBody({
        tenantEmail: `missing-${suffix}@example.com`,
      }),
      ownerToken
    );

    assertError(result, 404);
  });

  await t.test("TC15 - Invalid contract dates", async () => {
    const result = await request(
      "/contracts",
      "POST",
      createBody({
        endDate: startDate,
      }),
      ownerToken
    );

    assertError(result, 400);
  });

  await t.test("TC16 - Invalid monthly rent", async () => {
    const result = await request(
      "/contracts",
      "POST",
      createBody({
        monthlyRent: -100000,
      }),
      ownerToken
    );

    assertError(result, 400);
  });

  await t.test("TC17 - Conflicting tenant fields", async () => {
    const result = await request(
      "/contracts",
      "POST",
      createBody({
        tenantId: tenant._id.toString(),
      }),
      ownerToken
    );

    assertError(result, 400);
  });

  await t.test("TC18 - Renew contract", async () => {
    const result = await request(
      `/contracts/${contractId}`,
      "PUT",
      {
        endDate: renewedEndDate,
      },
      ownerToken
    );

    assertSuccess(result);

    assert.equal(
      result.data.data.endDate,
      renewedEndDate
    );

    const saved = await Contract.findById(contractId);

    assert.equal(
      saved.endDate.toISOString(),
      renewedEndDate
    );
  });

  await t.test("TC19 - Invalid renewal date", async () => {
    const result = await request(
      `/contracts/${contractId}`,
      "PUT",
      {
        endDate,
      },
      ownerToken
    );

    assertError(result, 400);

    const saved = await Contract.findById(contractId);

    assert.equal(
      saved.endDate.toISOString(),
      renewedEndDate
    );
  });

  await t.test("TC20 - Edit contract", async () => {
    const result = await request(
      `/contracts/${contractId}`,
      "PUT",
      {
        monthlyRent: 3600000,
        deposit: 4000000,
        note: "Updated contract test",
      },
      ownerToken
    );

    assertSuccess(result);

    const saved = await Contract.findById(contractId);

    assert.equal(saved.monthlyRent, 3600000);
    assert.equal(saved.deposit, 4000000);
    assert.equal(saved.note, "Updated contract test");
  });

  await t.test("TC21 - Premature expiration", async () => {
    const result = await request(
      `/contracts/${contractId}`,
      "PUT",
      {
        status: "expired",
      },
      ownerToken
    );

    assertError(result, 400);

    const saved = await Contract.findById(contractId);

    assert.equal(saved.status, "active");
  });

  await t.test("TC22 - Terminate contract", async () => {
    const result = await request(
      `/contracts/${contractId}`,
      "PUT",
      {
        status: "terminated",
      },
      ownerToken
    );

    assertSuccess(result);

    assert.equal(
      result.data.data.status,
      "terminated"
    );
  });

  await t.test("TC23 - Edit terminated contract", async () => {
    const result = await request(
      `/contracts/${contractId}`,
      "PUT",
      {
        monthlyRent: 5000000,
      },
      ownerToken
    );

    assertError(result, 409);

    const saved = await Contract.findById(contractId);

    assert.equal(saved.monthlyRent, 3600000);
    assert.equal(saved.status, "terminated");
  });

  await t.test("TC24 - Room released", async () => {
    const savedRoom = await Room.findById(room._id);

    assert.equal(savedRoom.status, "available");

    const savedRoomB = await Room.findById(roomB._id);

    assert.equal(savedRoomB.status, "occupied");

    const result = await request(
      "/contracts/options",
      "GET",
      undefined,
      ownerToken
    );

    assertSuccess(result);

    const ids = result.data.data.rooms.map(
      (item) => item._id
    );

    assert.ok(ids.includes(room._id.toString()));
    assert.equal(
      ids.includes(roomB._id.toString()),
      false
    );
  });

  await t.test("TC25 - Contract status filters", async () => {
    const active = await request(
      "/contracts?status=active",
      "GET",
      undefined,
      ownerToken
    );

    assertSuccess(active);

    assert.equal(active.data.data.length, 1);
    assert.equal(
      active.data.data[0]._id,
      contractBId
    );

    const terminated = await request(
      "/contracts?status=terminated",
      "GET",
      undefined,
      ownerToken
    );

    assertSuccess(terminated);

    assert.equal(terminated.data.data.length, 1);
    assert.equal(
      terminated.data.data[0]._id,
      contractId
    );
  });
});
