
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
const MeterReading = require("../src/models/MeterReading");
const Invoice = require("../src/models/Invoice");

test("Invoice Management API", async (t) => {
  let server;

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
    MeterReading,
    Invoice,
  ]) {
    await Model.init();
  }

  await new Promise((resolve, reject) => {
    server = app.listen(0, "127.0.0.1", resolve);
    server.once("error", reject);
  });

  const baseUrl =
    `http://127.0.0.1:${server.address().port}/api`;

  const password = await bcrypt.hash(
    "InvoiceTest@2026",
    10
  );

  const createUser = (name, email, role) =>
    User.create({
      fullName: name,
      email,
      password,
      role,
      isActive: true,
    });

  const owner = await createUser(
    "Invoice Owner A",
    "invoice-owner-a@example.com",
    "owner"
  );

  const ownerB = await createUser(
    "Invoice Owner B",
    "invoice-owner-b@example.com",
    "owner"
  );

  const tenant = await createUser(
    "Invoice Tenant A",
    "invoice-tenant-a@example.com",
    "tenant"
  );

  const tenantB = await createUser(
    "Invoice Tenant B",
    "invoice-tenant-b@example.com",
    "tenant"
  );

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
    name: "Invoice Test Building A",
    address: "Test Address A",
    electricityPrice: 3500,
    waterPrice: 20000,
    isActive: true,
  });

  const buildingB = await Building.create({
    ownerId: ownerB._id,
    name: "Invoice Test Building B",
    address: "Test Address B",
    electricityPrice: 4000,
    waterPrice: 25000,
    isActive: true,
  });

  const createRoom = (buildingId, roomNumber) =>
    Room.create({
      buildingId,
      roomNumber,
      floor: 1,
      area: 25,
      price: 2500000,
      maxOccupants: 2,
      status: "occupied",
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

  const createContract = (
    roomId,
    tenantId,
    ownerId
  ) =>
    Contract.create({
      roomId,
      tenantId,
      ownerId,
      startDate: new Date("2025-01-01"),
      endDate: new Date("2027-12-31"),
      monthlyRent: 2500000,
      deposit: 2500000,
      status: "active",
      note: "",
    });

  const contract = await createContract(
    room._id,
    tenant._id,
    owner._id
  );

  const contract2 = await createContract(
    room2._id,
    tenant._id,
    owner._id
  );

  const contract3 = await createContract(
    room3._id,
    tenant._id,
    owner._id
  );

  const foreignContract = await createContract(
    foreignRoom._id,
    tenantB._id,
    ownerB._id
  );

  const createReading = (
    roomId,
    month,
    year
  ) =>
    MeterReading.create({
      roomId,
      month,
      year,
      electricityOld: 100,
      electricityNew: 250,
      waterOld: 20,
      waterNew: 32,
      note: "Invoice test reading",
    });

  const reading = await createReading(
    room._id,
    11,
    2026
  );

  await createReading(
    room3._id,
    11,
    2026
  );

  await createReading(
    foreignRoom._id,
    11,
    2026
  );

  await createReading(
    room2._id,
    1,
    2025
  );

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
    contractId: contract._id.toString(),
    month: 11,
    year: 2026,
    otherFee: 100000,
    dueDate: "2099-12-05",
    note: "Invoice automated test",
  };

  const newId = () =>
    new mongoose.Types.ObjectId().toString();

  let invoiceId;
  let overdueId;
  let foreignInvoiceId;

  await t.test("TC01 - Health check", async () => {
    const result = await request("/health");

    assert.equal(result.status, 200);
    assert.equal(result.data.success, true);
  });

  await t.test("TC02 - Missing token", async () => {
    const result = await request(
      "/invoices",
      "GET",
      undefined,
      null
    );

    assert.equal(result.status, 401);
  });

  await t.test("TC03 - Invalid token", async () => {
    const result = await request(
      "/invoices",
      "GET",
      undefined,
      "invalid-token"
    );

    assert.equal(result.status, 401);
  });

  await t.test("TC04 - Tenant forbidden", async () => {
    const result = await request(
      "/invoices",
      "GET",
      undefined,
      tenantToken
    );

    assert.equal(result.status, 403);
  });

  await t.test("TC05 - Initial invoice list", async () => {
    const result = await request("/invoices");

    assert.equal(result.status, 200);
    assert.equal(result.data.data.length, 0);
  });

  await t.test("TC06 - Owner invoice options", async () => {
    const result = await request(
      "/invoices/options?month=11&year=2026"
    );

    assert.equal(result.status, 200);

    const contracts = result.data.data.contracts;

    assert.equal(contracts.length, 3);

    assert.ok(
      !contracts.some(
        (item) =>
          item._id === foreignContract._id.toString()
      )
    );
  });

  await t.test("TC07 - Invoice eligibility", async () => {
    const result = await request(
      "/invoices/options?month=11&year=2026"
    );

    assert.equal(result.status, 200);

    const selected = result.data.data.contracts.find(
      (item) =>
        item._id === contract._id.toString()
    );

    const missing = result.data.data.contracts.find(
      (item) =>
        item._id === contract2._id.toString()
    );

    assert.equal(selected.canCreate, true);
    assert.equal(selected.hasReading, true);
    assert.equal(missing.canCreate, false);
    assert.equal(missing.hasReading, false);
  });

  await t.test("TC08 - Invalid month options", async () => {
    const result = await request(
      "/invoices/options?month=13&year=2026"
    );

    assert.equal(result.status, 400);
  });

  await t.test("TC09 - Create invoice", async () => {
    const result = await request(
      "/invoices",
      "POST",
      sample
    );

    assert.equal(
      result.status,
      201,
      JSON.stringify(result.data)
    );

    assert.equal(result.data.success, true);

    invoiceId = result.data.data._id;

    assert.ok(invoiceId);
    assert.equal(result.data.data.status, "unpaid");
    assert.equal(result.data.data.paidAt, null);
  });

  await t.test("TC10 - Automatic fee calculation", async () => {
    const invoice = await Invoice.findById(
      invoiceId
    ).lean();

    assert.ok(invoice);

    assert.equal(invoice.roomFee, 2500000);
    assert.equal(invoice.electricityFee, 525000);
    assert.equal(invoice.waterFee, 240000);
    assert.equal(invoice.otherFee, 100000);
    assert.equal(invoice.totalAmount, 3365000);
  });

  await t.test("TC11 - Invoice detail", async () => {
    const result = await request(
      `/invoices/${invoiceId}`
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.data._id, invoiceId);

    assert.equal(
      result.data.data.roomId.roomNumber,
      "A101"
    );
  });

  await t.test("TC12 - Invalid invoice ID", async () => {
    const result = await request(
      "/invoices/invalid-id"
    );

    assert.equal(result.status, 400);
  });

  await t.test("TC13 - Invoice not found", async () => {
    const result = await request(
      `/invoices/${newId()}`
    );

    assert.equal(result.status, 404);
  });

  await t.test("TC14 - Duplicate invoice rejected", async () => {
    const result = await request(
      "/invoices",
      "POST",
      sample
    );

    assert.equal(result.status, 409);
  });

  await t.test("TC15 - Missing meter reading", async () => {
    const result = await request(
      "/invoices",
      "POST",
      {
        ...sample,
        contractId: contract2._id.toString(),
      }
    );

    assert.equal(result.status, 409);
  });

  await t.test("TC16 - Invalid contract ID", async () => {
    const result = await request(
      "/invoices",
      "POST",
      {
        ...sample,
        contractId: "invalid-id",
      }
    );

    assert.equal(result.status, 400);
  });

  await t.test("TC17 - Contract not found", async () => {
    const result = await request(
      "/invoices",
      "POST",
      {
        ...sample,
        contractId: newId(),
      }
    );

    assert.equal(result.status, 404);
  });

  await t.test("TC18 - Foreign contract rejected", async () => {
    const result = await request(
      "/invoices",
      "POST",
      {
        ...sample,
        contractId:
          foreignContract._id.toString(),
      }
    );

    assert.equal(result.status, 404);
  });

  await t.test("TC19 - Invalid month", async () => {
    const result = await request(
      "/invoices",
      "POST",
      {
        ...sample,
        month: 13,
      }
    );

    assert.equal(result.status, 400);
  });

  await t.test("TC20 - Invalid year", async () => {
    const result = await request(
      "/invoices",
      "POST",
      {
        ...sample,
        year: 1999,
      }
    );

    assert.equal(result.status, 400);
  });

  await t.test("TC21 - Negative other fee", async () => {
    const result = await request(
      "/invoices",
      "POST",
      {
        ...sample,
        otherFee: -1000,
      }
    );

    assert.equal(result.status, 400);
  });

  await t.test("TC22 - Invalid other fee", async () => {
    const result = await request(
      "/invoices",
      "POST",
      {
        ...sample,
        otherFee: "invalid",
      }
    );

    assert.equal(result.status, 400);
  });

  await t.test("TC23 - Invalid due date", async () => {
    const result = await request(
      "/invoices",
      "POST",
      {
        ...sample,
        dueDate: "2026-02-30",
      }
    );

    assert.equal(result.status, 400);
  });

  await t.test("TC24 - Due date before period", async () => {
    const result = await request(
      "/invoices",
      "POST",
      {
        ...sample,
        dueDate: "2026-10-01",
      }
    );

    assert.equal(result.status, 400);
  });

  await t.test("TC25 - Contract outside billing period", async () => {
    const result = await request(
      "/invoices",
      "POST",
      {
        ...sample,
        month: 1,
        year: 2024,
      }
    );

    assert.equal(result.status, 409);
  });

  await t.test("TC26 - Reject injected total amount", async () => {
    const result = await request(
      "/invoices",
      "POST",
      {
        ...sample,
        totalAmount: 1,
      }
    );

    assert.equal(result.status, 400);
  });

  await t.test("TC27 - Reject injected status", async () => {
    const result = await request(
      "/invoices",
      "POST",
      {
        ...sample,
        status: "paid",
      }
    );

    assert.equal(result.status, 400);
  });

  await t.test("TC28 - Tenant creation forbidden", async () => {
    const result = await request(
      "/invoices",
      "POST",
      sample,
      tenantToken
    );

    assert.equal(result.status, 403);
  });

  await t.test("TC29 - Cross-owner detail isolation", async () => {
    const result = await request(
      `/invoices/${invoiceId}`,
      "GET",
      undefined,
      ownerBToken
    );

    assert.equal(result.status, 404);
  });

  await t.test("TC30 - Cross-owner list isolation", async () => {
    const result = await request(
      "/invoices",
      "GET",
      undefined,
      ownerBToken
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.data.length, 0);
  });

  await t.test("TC31 - Invoice options duplicate protection", async () => {
    const result = await request(
      "/invoices/options?month=11&year=2026"
    );

    assert.equal(result.status, 200);

    const selected = result.data.data.contracts.find(
      (item) =>
        item._id === contract._id.toString()
    );

    assert.equal(selected.hasInvoice, true);
    assert.equal(selected.canCreate, false);
  });

  await t.test("TC32 - Meter reading invoice lock", async () => {
    const result = await request(
      `/meter-readings/${reading._id}`,
      "PUT",
      {
        note: "Must not change",
      }
    );

    assert.equal(result.status, 409);

    const saved = await MeterReading.findById(
      reading._id
    ).lean();

    assert.equal(
      saved.note,
      "Invoice test reading"
    );
  });

  await t.test("TC33 - Bulk meter invoice lock", async () => {
    const result = await request(
      "/meter-readings/bulk",
      "POST",
      {
        month: 11,
        year: 2026,
        readings: [
          {
            roomId: room._id.toString(),
            electricityOld: 100,
            electricityNew: 260,
            waterOld: 20,
            waterNew: 32,
            note: "Must not change",
          },
        ],
      }
    );

    assert.equal(result.status, 409);
  });

  await t.test("TC34 - Foreign payment forbidden", async () => {
    const result = await request(
      `/invoices/${invoiceId}`,
      "PUT",
      { status: "paid" },
      ownerBToken
    );

    assert.equal(result.status, 404);
  });

  await t.test("TC35 - Tenant payment forbidden", async () => {
    const result = await request(
      `/invoices/${invoiceId}`,
      "PUT",
      { status: "paid" },
      tenantToken
    );

    assert.equal(result.status, 403);
  });

  await t.test("TC36 - Reject amount modification", async () => {
    const result = await request(
      `/invoices/${invoiceId}`,
      "PUT",
      {
        status: "paid",
        totalAmount: 1,
      }
    );

    assert.equal(result.status, 400);
  });

  await t.test("TC37 - Reject paidAt modification", async () => {
    const result = await request(
      `/invoices/${invoiceId}`,
      "PUT",
      {
        status: "paid",
        paidAt: "2025-01-01",
      }
    );

    assert.equal(result.status, 400);
  });

  await t.test("TC38 - Invalid payment status", async () => {
    const result = await request(
      `/invoices/${invoiceId}`,
      "PUT",
      { status: "unpaid" }
    );

    assert.equal(result.status, 400);
  });

  await t.test("TC39 - Confirm payment", async () => {
    const result = await request(
      `/invoices/${invoiceId}`,
      "PUT",
      { status: "paid" }
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.data.status, "paid");
    assert.ok(result.data.data.paidAt);

    assert.equal(
      result.data.data.totalAmount,
      3365000
    );
  });

  await t.test("TC40 - Duplicate payment rejected", async () => {
    const result = await request(
      `/invoices/${invoiceId}`,
      "PUT",
      { status: "paid" }
    );

    assert.equal(result.status, 409);
  });

  await t.test("TC41 - Payment persistence", async () => {
    const result = await request(
      `/invoices/${invoiceId}`
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.data.status, "paid");
    assert.ok(result.data.data.paidAt);

    const invoice = await Invoice.findById(
      invoiceId
    ).lean();

    assert.equal(invoice.status, "paid");
    assert.ok(invoice.paidAt instanceof Date);
    assert.equal(invoice.totalAmount, 3365000);
  });

  await t.test("TC42 - Paid invoice filter", async () => {
    const result = await request(
      "/invoices?month=11&year=2026&status=paid"
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.data.length, 1);
    assert.equal(
      result.data.data[0]._id,
      invoiceId
    );
  });

  await t.test("TC43 - Unpaid invoice filter", async () => {
    const result = await request(
      "/invoices?month=11&year=2026&status=unpaid"
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.data.length, 0);
  });

  await t.test("TC44 - Create overdue invoice", async () => {
    const result = await request(
      "/invoices",
      "POST",
      {
        contractId: contract2._id.toString(),
        month: 1,
        year: 2025,
        otherFee: 0,
        dueDate: "2025-02-05",
        note: "Overdue test",
      }
    );

    assert.equal(result.status, 201);
    assert.equal(result.data.data.status, "overdue");

    overdueId = result.data.data._id;
    assert.ok(overdueId);
  });

  await t.test("TC45 - Overdue invoice filter", async () => {
    const result = await request(
      "/invoices?status=overdue"
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.data.length, 1);
    assert.equal(
      result.data.data[0]._id,
      overdueId
    );
  });

  await t.test("TC46 - Pay overdue invoice", async () => {
    const result = await request(
      `/invoices/${overdueId}`,
      "PUT",
      { status: "paid" }
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.data.status, "paid");
    assert.ok(result.data.data.paidAt);
  });

  await t.test("TC47 - Concurrent invoice creation", async () => {
    const body = {
      ...sample,
      contractId: contract3._id.toString(),
    };

    const results = await Promise.all([
      request("/invoices", "POST", body),
      request("/invoices", "POST", body),
    ]);

    const statuses = results
      .map((item) => item.status)
      .sort((a, b) => a - b);

    assert.deepEqual(statuses, [201, 409]);

    const count = await Invoice.countDocuments({
      contractId: contract3._id,
      month: 11,
      year: 2026,
    });

    assert.equal(count, 1);
  });

  await t.test("TC48 - Concurrent payment confirmation", async () => {
    const invoice = await Invoice.findOne({
      contractId: contract3._id,
      month: 11,
      year: 2026,
    });

    assert.ok(invoice);

    const path = `/invoices/${invoice._id}`;

    const results = await Promise.all([
      request(path, "PUT", { status: "paid" }),
      request(path, "PUT", { status: "paid" }),
    ]);

    const statuses = results
      .map((item) => item.status)
      .sort((a, b) => a - b);

    assert.deepEqual(statuses, [200, 409]);

    const saved = await Invoice.findById(
      invoice._id
    ).lean();

    assert.equal(saved.status, "paid");
    assert.ok(saved.paidAt);
  });

  await t.test("TC49 - Second owner creates own invoice", async () => {
    const result = await request(
      "/invoices",
      "POST",
      {
        ...sample,
        contractId:
          foreignContract._id.toString(),
      },
      ownerBToken
    );

    assert.equal(result.status, 201);

    foreignInvoiceId = result.data.data._id;

    assert.ok(foreignInvoiceId);

    assert.equal(
      result.data.data.electricityFee,
      600000
    );

    assert.equal(
      result.data.data.waterFee,
      300000
    );

    assert.equal(
      result.data.data.totalAmount,
      3500000
    );
  });

  await t.test("TC50 - Owner A cannot access owner B invoice", async () => {
    const result = await request(
      `/invoices/${foreignInvoiceId}`
    );

    assert.equal(result.status, 404);
  });

  await t.test("TC51 - Owner invoice list remains isolated", async () => {
    const result = await request("/invoices");

    assert.equal(result.status, 200);
    assert.equal(result.data.data.length, 3);

    assert.ok(
      !result.data.data.some(
        (item) => item._id === foreignInvoiceId
      )
    );
  });

  await t.test("TC52 - Invalid status filter", async () => {
    const result = await request(
      "/invoices?status=invalid"
    );

    assert.equal(result.status, 400);
  });

  await t.test("TC53 - Final invoice database consistency", async () => {
    const invoices = await Invoice.find().lean();

    assert.equal(invoices.length, 4);

    const periods = new Set();

    for (const invoice of invoices) {
      assert.equal(
        invoice.totalAmount,
        invoice.roomFee +
          invoice.electricityFee +
          invoice.waterFee +
          invoice.otherFee
      );

      assert.ok(invoice.totalAmount >= 0);

      if (invoice.status === "paid") {
        assert.ok(invoice.paidAt);
      } else {
        assert.equal(invoice.paidAt, null);
      }

      const key = [
        invoice.roomId.toString(),
        invoice.month,
        invoice.year,
      ].join("-");

      assert.ok(
        !periods.has(key),
        "Duplicate room invoice period"
      );

      periods.add(key);

      const meterReading =
        await MeterReading.findOne({
          roomId: invoice.roomId,
          month: invoice.month,
          year: invoice.year,
        });

      assert.ok(
        meterReading,
        "Invoice must have a meter reading"
      );

      const relatedContract =
        await Contract.findById(
          invoice.contractId
        );

      assert.ok(relatedContract);

      assert.equal(
        relatedContract.roomId.toString(),
        invoice.roomId.toString()
      );

      assert.equal(
        relatedContract.tenantId.toString(),
        invoice.tenantId.toString()
      );
    }
  });
});
