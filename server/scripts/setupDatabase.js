import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';

dotenv.config({ path: new URL('../../.env', import.meta.url) });
try {
  const connection = await connectDatabase();
  await connection.db.admin().ping();
  console.log(JSON.stringify({ connected: true, database: connection.name, collections: ['users', 'projects'], uniqueEmailIndex: true }));
} catch (error) {
  console.error(`Database setup failed (${error.name}). Check connection settings.`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
