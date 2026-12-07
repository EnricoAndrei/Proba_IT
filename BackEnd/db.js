import mongoose from "mongoose";

export default async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error("Missing MONGO_URI in BackEnd/.env");
  }

  await mongoose.connect(mongoUri);
  console.log("Connected to MongoDB:", mongoose.connection.name);
}
