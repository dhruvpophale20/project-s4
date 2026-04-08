import mongoose from "mongoose";

/**
 * Connects to MongoDB and sets up event listeners for connection management.
 */
const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    console.error("❌ MONGO_URI is not defined in environment variables.");
    process.exit(1);
  }

  try {
    // Connection Options (Modern Mongoose handles most defaults, but these are good to keep explicit)
    const options = {
      autoIndex: true, // Build indexes (default: true)
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
    };

    const conn = await mongoose.connect(uri, options);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

    // --- Connection Events ---
    mongoose.connection.on("error", (err) => {
      console.error(`❌ MongoDB connection error: ${err}`);
    });

    mongoose.connection.on("disconnected", () => {
      console.warn("⚠️ MongoDB disconnected. Attempting to reconnect...");
    });

    mongoose.connection.on("reconnected", () => {
      console.log("✅ MongoDB reconnected.");
    });

  } catch (error) {
    console.error(`❌ Initial MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

/**
 * Gracefully closes the MongoDB connection.
 */
export const closeDB = async () => {
  try {
    await mongoose.connection.close();
    console.log("📁 MongoDB connection closed gracefully.");
  } catch (error) {
    console.error(`❌ Error during MongoDB shutdown: ${error.message}`);
  }
};

export default connectDB;

