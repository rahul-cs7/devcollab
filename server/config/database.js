import mongoose from 'mongoose';
import User from '../models/User.js';
import Project from '../models/Project.js';

export async function connectDatabase() {
  if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI in .env.');
  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: process.env.MONGODB_DB_NAME || 'devcollab',
    serverSelectionTimeoutMS: 10000,
  });
  // Initialize collections and the unique email index before accepting signups.
  await Promise.all([User.init(), Project.init()]);
  return mongoose.connection;
}
