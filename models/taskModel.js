/**
 * models/taskModel.js
 *
 * Mongoose schema and model for a Task document.
 *
 * Key Decisions:
 *  - `timestamps: true` automatically adds `createdAt` and `updatedAt`
 *    fields, which is valuable for sorting and auditing without extra code.
 *  - `completed` defaults to false so newly created tasks are always "open".
 *  - `title` uses `trim: true` to prevent whitespace-only titles from
 *    slipping past the `required` validator.
 *  - `dueDate` and `category` are optional bonus fields that add real-world
 *    utility without breaking the core CRUD contract.
 */

const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    // ── Core Fields ──────────────────────────────────────────────────
    title: {
      type: String,
      required: [true, "Task title is required"], // Custom error message shown to client
      trim: true, // Strip leading/trailing whitespace before saving
      maxlength: [100, "Title cannot exceed 100 characters"],
    },

    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
      default: "",
    },

    completed: {
      type: Boolean,
      default: false, // All new tasks start as incomplete
    },

    // ── Bonus / Optional Fields ───────────────────────────────────────
    dueDate: {
      type: Date,
      default: null,
    },

    category: {
      type: String,
      trim: true,
      enum: {
        values: ["work", "personal", "shopping", "health", "other", ""],
        message: '"{VALUE}" is not a valid category',
      },
      default: "",
    },
  },
  {
    // Automatically manages createdAt and updatedAt timestamps
    timestamps: true,
  }
);

const Task = mongoose.model("Task", taskSchema);

module.exports = Task;
