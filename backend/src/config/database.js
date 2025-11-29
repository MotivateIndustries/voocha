import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/dealfinder');
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.log('❌ MongoDB Connection Failed:', error.message);
    console.log('⚠️ Running without database - basic API only');
    return false;
  }
};

export default connectDB;