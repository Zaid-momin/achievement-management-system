const test = require("node:test");
const assert = require("node:assert");
const crypto = require("crypto");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

process.env.JWT_SECRET = crypto.randomUUID();
process.env.ADMIN_EMAIL = "admin@example.com";
process.env.ADMIN_PASSWORD = crypto.randomUUID();
delete process.env.CLOUDINARY_URL;

const app = require("../src/app");
const createAdmin = require("../src/config/createAdmin");

test("register, submit, search, approve and access rules", async (t) => {
  const database = await MongoMemoryServer.create();
  await mongoose.connect(database.getUri());
  await mongoose.model("User").init();
  await createAdmin();
  const server = app.listen(0);
  t.after(async () => {
    server.close();
    await mongoose.disconnect();
    await database.stop();
  });

  const base = `http://localhost:${server.address().port}/api`;
  const call = async (path, { token, method = "GET", json, form } = {}) => {
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    if (json) headers["Content-Type"] = "application/json";
    const response = await fetch(base + path, {
      method, headers, body: json ? JSON.stringify(json) : form,
    });
    return { status: response.status, body: await response.json() };
  };

  const password = crypto.randomUUID();
  const account = { name: "Test Student", email: "student@example.com", password, role: "admin" };
  const registered = await call("/auth/register", { method: "POST", json: account });
  assert.equal(registered.status, 201);
  assert.equal(registered.body.role, "student", "role in request must be ignored");
  assert.equal((await call("/auth/register", { method: "POST", json: account })).status, 409);
  const wrong = { email: account.email, password: "not-the-password" };
  assert.equal((await call("/auth/login", { method: "POST", json: wrong })).status, 401);
  assert.equal((await call("/achievements")).status, 401);

  const student = registered.body.token;
  const form = new FormData();
  form.set("title", "Hackathon participant");
  form.set("category", "technical");
  form.set("certificate", new Blob(["%PDF-1.4 test"], { type: "application/pdf" }), "c.pdf");
  const created = await call("/achievements", { method: "POST", token: student, form });
  assert.equal(created.status, 201);
  assert.match(created.body.certificateUrl, /^\/uploads\/.+\.pdf$/);
  t.after(() => require("fs").rmSync(
    require("path").join(__dirname, "..", created.body.certificateUrl), { force: true }));

  const id = created.body._id;
  const approve = { method: "PATCH", json: { status: "approved" } };
  assert.equal((await call(`/achievements/${id}`, { ...approve, token: student })).status, 403);

  const login = { email: "admin@example.com", password: process.env.ADMIN_PASSWORD };
  const admin = (await call("/auth/login", { method: "POST", json: login })).body.token;
  assert.equal((await call(`/achievements/${id}`, { ...approve, token: admin })).status, 200);

  const found = await call("/achievements?search=hack&status=approved", { token: admin });
  assert.equal(found.body.length, 1);
  const none = await call("/achievements?search=.*zzz", { token: admin });
  assert.equal(none.body.length, 0);

  const other = { name: "Other", email: "other@example.com", password };
  const second = (await call("/auth/register", { method: "POST", json: other })).body.token;
  assert.equal((await call("/achievements", { token: second })).body.length, 0);
});
