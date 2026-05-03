/**
 * controllers/taskController.js
 *
 * Contains all business logic for Task CRUD operations.
 *
 * Key Decisions:
 *  - Controllers are kept thin: they validate input, call the model,
 *    and send a response. No DB query logic lives here directly.
 *  - All functions are wrapped with asyncHandler (imported from utils)
 *    so we never need try/catch blocks — errors bubble up automatically.
 *  - Consistent response shape: { success, count?, data/message }
 *    makes it easy for front-end clients to handle responses uniformly.
 */

const Task = require("../models/taskModel");
const asyncHandler = require("../utils/asyncHandler");

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Create a new task
// @route   POST /api/tasks
// @access  Public
// ─────────────────────────────────────────────────────────────────────────────
const createTask = asyncHandler(async (req, res) => {
  const { title, description, dueDate, category } = req.body;

  // Guard: title is mandatory — Mongoose validator will also catch this,
  // but an early explicit check gives a cleaner 400 vs a 500.
  if (!title || title.trim() === "") {
    res.status(400);
    throw new Error("Task title is required and cannot be empty");
  }

  const task = await Task.create({
    title,
    description,
    dueDate: dueDate || null,
    category: category || "",
  });

  res.status(201).json({
    success: true,
    data: task,
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get all tasks (with optional filtering)
// @route   GET /api/tasks
// @access  Public
// Query params:
//   ?completed=true|false  → filter by completion status
//   ?category=work         → filter by category
//   ?sort=createdAt|-createdAt|dueDate|-dueDate  → sort order (prefix - = desc)
// ─────────────────────────────────────────────────────────────────────────────
const getTasks = asyncHandler(async (req, res) => {
  const { completed, category, sort } = req.query;

  // Build a dynamic filter object based on provided query params
  const filter = {};

  if (completed !== undefined) {
    // Convert string "true"/"false" to boolean
    filter.completed = completed === "true";
  }

  if (category) {
    filter.category = category;
  }

  // Build sort object. Default: newest first.
  let sortOption = { createdAt: -1 };
  if (sort) {
    const direction = sort.startsWith("-") ? -1 : 1;
    const field = sort.replace("-", "");
    sortOption = { [field]: direction };
  }

  const tasks = await Task.find(filter).sort(sortOption);

  res.status(200).json({
    success: true,
    count: tasks.length,
    data: tasks,
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get a single task by ID
// @route   GET /api/tasks/:id
// @access  Public
// ─────────────────────────────────────────────────────────────────────────────
const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    res.status(404);
    throw new Error(`Task not found with ID: ${req.params.id}`);
  }

  res.status(200).json({
    success: true,
    data: task,
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Update a task (title, description, completed, dueDate, category)
// @route   PUT /api/tasks/:id
// @access  Public
// ─────────────────────────────────────────────────────────────────────────────
const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    res.status(404);
    throw new Error(`Task not found with ID: ${req.params.id}`);
  }

  // Business Rule: Prevent marking an already-completed task as complete again.
  // This guards against accidental double-completion and preserves data integrity.
  if (req.body.completed === true && task.completed === true) {
    res.status(400);
    throw new Error("Task is already marked as completed");
  }

  // Guard: if title is being updated, it must not be empty
  if (req.body.title !== undefined && req.body.title.trim() === "") {
    res.status(400);
    throw new Error("Task title cannot be empty");
  }

  // Use findByIdAndUpdate with runValidators to enforce schema-level rules on update too.
  // new: true returns the updated document rather than the original.
  const updatedTask = await Task.findByIdAndUpdate(
    req.params.id,
    req.body,
    {
      new: true,
      runValidators: true, // Re-run schema validators on the new values
    }
  );

  res.status(200).json({
    success: true,
    data: updatedTask,
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Public
// ─────────────────────────────────────────────────────────────────────────────
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    res.status(404);
    throw new Error(`Task not found with ID: ${req.params.id}`);
  }

  await task.deleteOne();

  res.status(200).json({
    success: true,
    message: `Task "${task.title}" deleted successfully`,
    data: { id: req.params.id },
  });
});

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
};
