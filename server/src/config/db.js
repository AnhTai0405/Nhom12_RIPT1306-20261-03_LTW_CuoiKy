
const mongoose = require("mongoose");

const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing");
  }

  const conn = await mongoose.connect(
    process.env.MONGODB_URI,
    {
      serverSelectionTimeoutMS: 10000,
    }
  );

  console.log(`MongoDB connected: ${conn.connection.host}`);
  console.log(`Database: ${conn.connection.name}`);
};

module.exports = connectDB;
