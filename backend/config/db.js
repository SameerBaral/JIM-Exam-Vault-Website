const mongoose = require('mongoose');

let isConnected = 0;

const connectDB = async () => {
  if (isConnected || mongoose.connection.readyState >= 1) {
    isConnected = 1;
    return;
  }

  const mongoUri = process.env.MONGO_URI || 'mongodb+srv://baralsameer70_db_user:VBZlP8fjB5OdSaz7@cluster0.b4nbmn9.mongodb.net/mca-exam-portal?retryWrites=true&w=majority';

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
    });
    isConnected = conn.connections[0].readyState;
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    throw error;
  }
};

module.exports = connectDB;

