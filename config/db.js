/**
 * config/db.js
 *
 * Handles MongoDB connection using Mongoose.
 *
 * Key Decision: We export a function (not the connection itself) so that
 * server.js can await the connection before starting to listen.
 * This prevents the server from accepting requests before the DB is ready.
 */

const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // These options suppress deprecation warnings and ensure
      // a stable, modern connection behavior.
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    // Exit with failure code so the process manager (e.g. PM2) can restart.
    process.exit(1);
  }
};

module.exports = connectDB;
