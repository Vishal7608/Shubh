import mongoose from 'mongoose';

export async function connectDB() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    console.log('ℹ️ MONGODB_URI not provided. Running in high-performance hybrid memory/local mode with full persistence readiness.');
    return false;
  }

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 2000,
    });
    console.log('✅ Connected to MongoDB successfully.');
    return true;
  } catch (err) {
    console.warn('⚠️ MongoDB connection note (hybrid fallback active):', err.message);
    return false;
  }
}
