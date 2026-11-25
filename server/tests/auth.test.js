
const { test } = require("node:test");
const assert = require("node:assert/strict");

const BASE_URL = "http://localhost:5000/api";

let ownerToken;
let tenantToken;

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
  });

  return {
    status: response.status,
    data: await response.json(),
  };
}

test("Authentication API", async (t) => {
  await t.test("TC01 - Health check", async () => {
    const result = await request("/health");

    assert.equal(result.status, 200);
    assert.equal(result.data.success, true);
  });

  await t.test("TC02 - Owner login", async () => {
    const result = await request("/auth/login", "POST", {
      email: "owner@example.com",
      password: "OwnerTest@2026",
    });

    assert.equal(result.status, 200);
    assert.equal(result.data.user.role, "owner");
    assert.ok(result.data.token);

    ownerToken = result.data.token;
  });

  await t.test("TC03 - Tenant login", async () => {
    const result = await request("/auth/login", "POST", {
      email: "tenant@example.com",
      password: "TenantTest@2026",
    });

    assert.equal(result.status, 200);
    assert.equal(result.data.user.role, "tenant");
    assert.ok(result.data.token);

    tenantToken = result.data.token;
  });

  await t.test("TC04 - Incorrect password", async () => {
    const result = await request("/auth/login", "POST", {
      email: "owner@example.com",
      password: "WrongPassword123",
    });

    assert.equal(result.status, 401);
  });

  await t.test("TC05 - Missing login information", async () => {
    const result = await request("/auth/login", "POST", {
      email: "",
      password: "",
    });

    assert.equal(result.status, 400);
  });

  await t.test("TC06 - Access without token", async () => {
    const result = await request("/auth/me");

    assert.equal(result.status, 401);
  });

  await t.test("TC07 - Invalid token", async () => {
    const result = await request(
      "/auth/me",
      "GET",
      undefined,
      "invalid-token"
    );

    assert.equal(result.status, 401);
  });

  await t.test("TC08 - Get Owner profile", async () => {
    assert.ok(ownerToken);

    const result = await request(
      "/auth/me",
      "GET",
      undefined,
      ownerToken
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.user.role, "owner");
    assert.equal(result.data.user.password, undefined);
  });

  await t.test("TC09 - Owner authorization", async () => {
    assert.ok(ownerToken);

    const result = await request(
      "/auth/owner-test",
      "GET",
      undefined,
      ownerToken
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.success, true);
  });

  await t.test("TC10 - Tenant forbidden access", async () => {
    assert.ok(tenantToken);

    const result = await request(
      "/auth/owner-test",
      "GET",
      undefined,
      tenantToken
    );

    assert.equal(result.status, 403);
  });

  await t.test("TC11 - Duplicate email registration", async () => {
    const result = await request("/auth/register", "POST", {
      fullName: "Test User",
      email: "tenant@example.com",
      password: "RegisterTest@2026",
    });

    assert.equal(result.status, 409);
  });

  await t.test("TC12 - Invalid registration", async () => {
    const result = await request("/auth/register", "POST", {
      fullName: "A",
      email: "invalid-email",
      password: "123",
    });

    assert.equal(result.status, 400);
  });
});
