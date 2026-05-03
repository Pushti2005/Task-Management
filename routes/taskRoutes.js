/**
 * routes/taskRoutes.js
 *
 * Defines all HTTP routes for the Task resource and maps them to
 * their corresponding controller functions.
 *
 * Key Decision: Using express.Router() keeps routing modular.
 * The base path (/api/tasks) is defined once in server.js,
 * so this file only concerns itself with sub-paths.
 *
 * Route table:
 * ┌────────────────────────────┬──────────────────────────────────────────────┐
 * │ Method + Path              │ Description                                  │
 * ├────────────────────────────┼──────────────────────────────────────────────┤
 * │ POST   /api/tasks          │ Create a new task                            │
 * │ GET    /api/tasks          │ Get all tasks (supports filtering & sorting) │
 * │ GET    /api/tasks/:id      │ Get a single task by ID                      │
 * │ PUT    /api/tasks/:id      │ Update a task                                │
 * │ DELETE /api/tasks/:id      │ Delete a task                                │
 * └────────────────────────────┴──────────────────────────────────────────────┘
 */

const express = require("express");
const router = express.Router();

const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
} = require("../controllers/taskController");

// Collection-level routes (no ID needed)
router.route("/")
  .post(createTask)   // POST   /api/tasks
  .get(getTasks);     // GET    /api/tasks

// Document-level routes (specific task by ID)
router.route("/:id")
  .get(getTaskById)   // GET    /api/tasks/:id
  .put(updateTask)    // PUT    /api/tasks/:id
  .delete(deleteTask); // DELETE /api/tasks/:id

module.exports = router;
