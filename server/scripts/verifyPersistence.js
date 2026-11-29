import dotenv from 'dotenv';
import mongoose from 'mongoose';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { connectDatabase } from '../config/database.js';
import User from '../models/User.js';
import Project from '../models/Project.js';
import app from '../app.js';

dotenv.config({ path: new URL('../../.env', import.meta.url) });
let server, userId, projectId;
const email = `persistence-${randomBytes(12).toString('hex')}@example.invalid`;
const password = randomBytes(24).toString('hex');
try {
  assert.ok(process.env.JWT_SECRET?.length >= 32, 'JWT secret must be configured');
  await connectDatabase();
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => { server.once('listening', resolve); server.once('error', reject); });
  const base = `http://127.0.0.1:${server.address().port}/api`;
  async function request(path, method, body, token) {
    const response = await fetch(base + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const data = await response.json();
    assert.ok(response.ok, `API ${path} returned ${response.status}`);
    return data;
  }
  const signup = await request('/auth/signup', 'POST', { name: 'Temporary persistence check', email, password });
  userId = signup.user.id;
  const savedUser = await User.findById(userId).select('+password');
  assert.notEqual(savedUser.password, password);
  assert.ok(savedUser.password.startsWith('$2'));
  const project = await request('/projects', 'POST', { name: 'Temporary persistence verification', stack: ['React', 'Node.js', 'MongoDB'] }, signup.token);
  projectId = project._id;
  for (const action of [
    { action: 'task', title: 'Verify database persistence' },
    { action: 'code', code: 'const persisted = true;' },
    { action: 'test', name: 'Persistence check', status: 'Passed' },
    { action: 'deploy', url: 'https://example.com', environment: 'Preview' },
    { action: 'feedback', message: 'Database verification only' },
  ]) await request(`/projects/${projectId}`, 'PATCH', action, signup.token);

  await mongoose.disconnect();
  await connectDatabase();
  const login = await request('/auth/login', 'POST', { email, password });
  assert.equal(login.user.id, userId);
  const projects = await request('/projects', 'GET', undefined, login.token);
  const restored = projects.find(item => item._id === projectId);
  assert.ok(restored);
  assert.equal(restored.tasks.length, 1);
  assert.equal(restored.code, 'const persisted = true;');
  assert.equal(restored.tests[0].status, 'Passed');
  assert.equal(restored.deployments.length, 1);
  assert.equal(restored.feedback.length, 1);
  console.log(JSON.stringify({ database: mongoose.connection.name, signup: 'passed', passwordHash: 'passed', loginAfterReconnect: 'passed', projectPersistence: 'passed', tasksCodeTestsDeploymentsFeedback: 'passed' }));
} catch (error) {
  console.error(`Persistence verification failed (${error.name}); no credentials were logged.`);
  process.exitCode = 1;
} finally {
  try {
    if (!mongoose.connection.readyState && (userId || projectId)) await connectDatabase();
    if (projectId) await Project.deleteOne({ _id: projectId });
    if (userId) await User.deleteOne({ _id: userId });
    if (userId || projectId) console.log('Removed only the temporary verification account and project.');
  } finally {
    if (server) await new Promise(resolve => server.close(resolve));
    await mongoose.disconnect();
  }
}
