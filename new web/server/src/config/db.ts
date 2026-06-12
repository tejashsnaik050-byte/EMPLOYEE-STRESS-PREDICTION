import mongoose from "mongoose";

export const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/student_mgmt_3d";
  try {
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 2000,
    });
    console.log("MongoDB Connected successfully.");
    return true;
  } catch (error) {
    console.warn("MongoDB connection failed. Using high-fidelity in-memory database mock fallback.");
    return false;
  }
};
