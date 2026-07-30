import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { once } from 'node:events';
import { createApp } from '../src/api/index.js';

test('GET /api/items returns gallery items', async () => {
  const app = createApp();
  const server = http.createServer(app);
  server.listen(0);
  await once(server, 'listening');

  const { port } = server.address();
  const response = await fetch(`http://127.0.0.1:${port}/api/items`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.ok(Array.isArray(body));
  assert.ok(body.length > 0);

  server.close();
  await once(server, 'close');
});

test('POST /api/auth/login returns token', async () => {
  const app = createApp();
  const server = http.createServer(app);
  server.listen(0);
  await once(server, 'listening');

  const { port } = server.address();
  const response = await fetch(`http://127.0.0.1:${port}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'admin123' })
  });
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.ok(body.token);

  server.close();
  await once(server, 'close');
});
