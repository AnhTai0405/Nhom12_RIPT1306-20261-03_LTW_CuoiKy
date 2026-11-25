
const { test } = require("node:test");
const assert = require("node:assert/strict");

const BASE_URL = "http://localhost:5000/api";

let ownerToken;
let tenantToken;
let ownerId;
let ownerBToken;
let tenants = [];
let selectedTenantId;

async function request(path, method = "GET", body, token) {
  const headers = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15000),
  });

  return {
    status: response.status,
    data: await response.json(),
  };
}

function assertNoPassword(data) {
  if (!data || typeof data !== "object") return;

  assert.equal(
    Object.hasOwn(data, "password"),
    false
  );

  for (const value of Object.values(data)) {
    assertNoPassword(value);
  }
}

test("Tenant Management API", async (t) => {
  await t.test("TC01 - Owner login", async () => {
    const result = await request(
      "/auth/login",
      "POST",
      {
        email: "owner@example.com",
        password: "OwnerTest@2026",
      }
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.user.role, "owner");
    assert.ok(result.data.token);
    assert.ok(result.data.user.id);

    ownerToken = result.data.token;
    ownerId = result.data.user.id;
  });

  await t.test("TC02 - Tenant login", async () => {
    const result = await request(
      "/auth/login",
      "POST",
      {
        email: "tenant@example.com",
        password: "TenantTest@2026",
      }
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.user.role, "tenant");
    assert.ok(result.data.token);

    tenantToken = result.data.token;
  });

  await t.test("TC03 - Owner tenant list", async () => {
    assert.ok(ownerToken);

    const result = await request(
      "/tenants",
      "GET",
      undefined,
      ownerToken
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.success, true);
    assert.ok(Array.isArray(result.data.data));

    tenants = result.data.data;

    assert.ok(
      tenants.length > 0,
      "Missing tenant test fixtures"
    );

    selectedTenantId = tenants[0]._id;

    assert.ok(selectedTenantId);

    const ids = tenants.map((item) => item._id);

    assert.equal(new Set(ids).size, ids.length);
  });

  await t.test("TC04 - Missing token", async () => {
    const result = await request("/tenants");

    assert.equal(result.status, 401);
    assert.equal(result.data.success, false);
  });

  await t.test("TC05 - Invalid token", async () => {
    const result = await request(
      "/tenants",
      "GET",
      undefined,
      "invalid-token"
    );

    assert.equal(result.status, 401);
  });

  await t.test("TC06 - Tenant forbidden", async () => {
    assert.ok(tenantToken);

    const result = await request(
      "/tenants",
      "GET",
      undefined,
      tenantToken
    );

    assert.equal(result.status, 403);
  });

  await t.test("TC07 - Tenant detail", async () => {
    assert.ok(ownerToken);
    assert.ok(selectedTenantId);

    const result = await request(
      `/tenants/${selectedTenantId}`,
      "GET",
      undefined,
      ownerToken
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.success, true);
    assert.equal(
      result.data.data._id,
      selectedTenantId
    );

    assert.ok(
      Array.isArray(result.data.data.contracts)
    );

    assert.ok(
      result.data.data.contracts.length > 0
    );
  });

  await t.test("TC08 - Invalid tenant ID", async () => {
    const result = await request(
      "/tenants/123",
      "GET",
      undefined,
      ownerToken
    );

    assert.equal(result.status, 400);
  });

  await t.test("TC09 - Tenant not found", async () => {
    const result = await request(
      "/tenants/000000000000000000000000",
      "GET",
      undefined,
      ownerToken
    );

    assert.equal(result.status, 404);
  });

  await t.test("TC10 - Tenant detail forbidden", async () => {
    assert.ok(tenantToken);
    assert.ok(selectedTenantId);

    const result = await request(
      `/tenants/${selectedTenantId}`,
      "GET",
      undefined,
      tenantToken
    );

    assert.equal(result.status, 403);
  });

  await t.test("TC11 - Tenant list password privacy", async () => {
    assert.ok(ownerToken);

    const result = await request(
      "/tenants",
      "GET",
      undefined,
      ownerToken
    );

    assert.equal(result.status, 200);
    assert.ok(result.data.data.length > 0);

    assertNoPassword(result.data.data);
  });

  await t.test("TC12 - Tenant detail password privacy", async () => {
    assert.ok(selectedTenantId);

    const result = await request(
      `/tenants/${selectedTenantId}`,
      "GET",
      undefined,
      ownerToken
    );

    assert.equal(result.status, 200);

    assertNoPassword(result.data.data);
  });

  await t.test("TC13 - Contract owner isolation", async () => {
    assert.ok(ownerId);
    assert.ok(selectedTenantId);

    const result = await request(
      `/tenants/${selectedTenantId}`,
      "GET",
      undefined,
      ownerToken
    );

    assert.equal(result.status, 200);

    const contracts = result.data.data.contracts;

    assert.ok(contracts.length > 0);

    for (const contract of contracts) {
      assert.equal(
        String(contract.ownerId),
        String(ownerId)
      );

      assert.equal(
        String(contract.tenantId),
        String(selectedTenantId)
      );
    }
  });

  await t.test("TC14 - Cross-owner detail isolation", async (sub) => {
    const email = process.env.TEST_OWNER_B_EMAIL;
    const password = process.env.TEST_OWNER_B_PASSWORD;

    if (!email || !password) {
      sub.skip("Owner B credentials not configured");
      return;
    }

    assert.ok(ownerToken);
    assert.ok(tenants.length > 0);

    const login = await request(
      "/auth/login",
      "POST",
      { email, password }
    );

    assert.equal(login.status, 200);
    assert.equal(login.data.user.role, "owner");
    assert.notEqual(login.data.user.id, ownerId);
    assert.ok(login.data.token);

    ownerBToken = login.data.token;

    const list = await request(
      "/tenants",
      "GET",
      undefined,
      ownerBToken
    );

    assert.equal(list.status, 200);
    assert.ok(Array.isArray(list.data.data));

    const ownerBTenantIds = new Set(
      list.data.data.map((item) => item._id)
    );

    const exclusiveTenant = tenants.find(
      (item) => !ownerBTenantIds.has(item._id)
    );

    assert.ok(
      exclusiveTenant,
      "Missing exclusive tenant fixture"
    );

    const result = await request(
      `/tenants/${exclusiveTenant._id}`,
      "GET",
      undefined,
      ownerBToken
    );

    assert.equal(result.status, 404);
  });

  await t.test("TC15 - Cross-owner list isolation", async (sub) => {
    if (
      !process.env.TEST_OWNER_B_EMAIL ||
      !process.env.TEST_OWNER_B_PASSWORD
    ) {
      sub.skip("Owner B credentials not configured");
      return;
    }

    assert.ok(ownerBToken);
    assert.ok(ownerId);

    const ownerBList = await request(
      "/tenants",
      "GET",
      undefined,
      ownerBToken
    );

    assert.equal(ownerBList.status, 200);
    assert.ok(ownerBList.data.data.length > 0);

    const ownerBOnlyTenant = ownerBList.data.data.find(
      (item) =>
        !tenants.some(
          (tenant) => tenant._id === item._id
        )
    );

    assert.ok(
      ownerBOnlyTenant,
      "Missing Owner B exclusive tenant fixture"
    );

    const result = await request(
      `/tenants/${ownerBOnlyTenant._id}`,
      "GET",
      undefined,
      ownerToken
    );

    assert.equal(result.status, 404);

    const ownerList = await request(
      "/tenants",
      "GET",
      undefined,
      ownerToken
    );

    assert.equal(ownerList.status, 200);

    assert.equal(
      ownerList.data.data.some(
        (item) => item._id === ownerBOnlyTenant._id
      ),
      false
    );
  });
});
