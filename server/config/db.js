const mongoose = require("mongoose");

async function connectDatabase() {
  console.log("Mongo URI:", process.env.MONGODB_URI);

  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not configured.");
  }

  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Database connected");
}

module.exports = connectDatabase;