import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDatabase } from './config/database.js';
import app from './app.js';

dotenv.config({ path: new URL('../.env', import.meta.url) });
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('Set JWT_SECRET to at least 32 characters in .env.');
}
try {
  const connection = await connectDatabase();
  console.log(`MongoDB connected: ${connection.name}`);
  const server = app.listen(process.env.PORT || 5001, () => {
    console.log(`DevCollab API on http://localhost:${process.env.PORT || 5001}`);
  });
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    }));
  }
} catch (error) {
  console.error(`Database startup failed (${error.name}). Check MongoDB credentials and network access.`);
  await mongoose.disconnect();
  process.exitCode = 1;
}
