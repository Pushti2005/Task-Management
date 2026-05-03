/**
 * tests/task.test.js
 *
 * Unit + Integration tests using Jest and Supertest.
 *
 * Key Decision: We use supertest to make real HTTP requests against
 * the Express app without actually binding to a port. This tests the
 * full request/response pipeline (middleware, routing, controller) while
 * remaining fast and isolated.
 *
 * NOTE: These tests require a running MongoDB instance.
 * For CI/CD pipelines, use mongodb-memory-server for in-process MongoDB.
 */

const request = require("supertest");
const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config();

// Import app AFTER dotenv so env vars are loaded
const app = require("../server");
const Task = require("../models/taskModel");

// ── Test Setup & Teardown ─────────────────────────────────────────────────────

beforeAll(async () => {
  // Connect to a separate test database to avoid polluting dev data
  const testUri =
    process.env.MONGO_URI_TEST ||
    "mongodb://localhost:27017/todo_test_db";
  await mongoose.connect(testUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
});

afterEach(async () => {
  // Clean up all tasks after each test to ensure test isolation
  await Task.deleteMany({});
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

// ── Test Suite: POST /api/tasks ───────────────────────────────────────────────
describe("POST /api/tasks — Create Task", () => {
  it("should create a task with title and description", async () => {
    const res = await request(app).post("/api/tasks").send({
      title: "Buy groceries",
      description: "Milk, eggs, bread",
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe("Buy groceries");
    expect(res.body.data.completed).toBe(false); // Default value
  });

  it("should fail if title is missing", async () => {
    const res = await request(app).post("/api/tasks").send({
      description: "A task with no title",
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/title is required/i);
  });

  it("should fail if title is an empty string", async () => {
    const res = await request(app).post("/api/tasks").send({ title: "  " });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it("should create a task with optional fields (dueDate, category)", async () => {
    const res = await request(app).post("/api/tasks").send({
      title: "Doctor appointment",
      dueDate: "2025-12-01",
      category: "health",
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.category).toBe("health");
    expect(res.body.data.dueDate).toBeDefined();
  });
});

// ── Test Suite: GET /api/tasks ────────────────────────────────────────────────
describe("GET /api/tasks — Get All Tasks", () => {
  it("should return an empty array when no tasks exist", async () => {
    const res = await request(app).get("/api/tasks");

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.count).toBe(0);
    expect(res.body.data).toEqual([]);
  });

  it("should return all tasks", async () => {
    await Task.create([
      { title: "Task One" },
      { title: "Task Two" },
    ]);

    const res = await request(app).get("/api/tasks");

    expect(res.statusCode).toBe(200);
    expect(res.body.count).toBe(2);
  });

  it("should filter tasks by completed=true", async () => {
    await Task.create([
      { title: "Done task", completed: true },
      { title: "Pending task", completed: false },
    ]);

    const res = await request(app).get("/api/tasks?completed=true");

    expect(res.statusCode).toBe(200);
    expect(res.body.count).toBe(1);
    expect(res.body.data[0].completed).toBe(true);
  });
});

// ── Test Suite: PUT /api/tasks/:id ────────────────────────────────────────────
describe("PUT /api/tasks/:id — Update Task", () => {
  it("should update a task title", async () => {
    const task = await Task.create({ title: "Old title" });

    const res = await request(app)
      .put(`/api/tasks/${task._id}`)
      .send({ title: "New title" });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.title).toBe("New title");
  });

  it("should mark a task as completed", async () => {
    const task = await Task.create({ title: "Finish report" });

    const res = await request(app)
      .put(`/api/tasks/${task._id}`)
      .send({ completed: true });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.completed).toBe(true);
  });

  it("should reject marking an already-completed task as complete", async () => {
    const task = await Task.create({ title: "Already done", completed: true });

    const res = await request(app)
      .put(`/api/tasks/${task._id}`)
      .send({ completed: true });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/already marked as completed/i);
  });

  it("should return 404 for a non-existent task ID", async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const res = await request(app)
      .put(`/api/tasks/${fakeId}`)
      .send({ title: "Ghost task" });

    expect(res.statusCode).toBe(404);
  });

  it("should return 400 for an invalid ObjectId format", async () => {
    const res = await request(app)
      .put("/api/tasks/not-a-valid-id")
      .send({ title: "Bad ID" });

    expect(res.statusCode).toBe(400);
  });
});

// ── Test Suite: DELETE /api/tasks/:id ─────────────────────────────────────────
describe("DELETE /api/tasks/:id — Delete Task", () => {
  it("should delete an existing task", async () => {
    const task = await Task.create({ title: "To be deleted" });

    const res = await request(app).delete(`/api/tasks/${task._id}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);

    // Verify it's actually gone from the database
    const deleted = await Task.findById(task._id);
    expect(deleted).toBeNull();
  });

  it("should return 404 when deleting a non-existent task", async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const res = await request(app).delete(`/api/tasks/${fakeId}`);

    expect(res.statusCode).toBe(404);
  });
});
