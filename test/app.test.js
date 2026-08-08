import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createApp } from '../src/app.js';

async function request(app, method, path, body) {
  const server = app.listen(0);
  const { port } = server.address();
  const response = await fetch(`http://127.0.0.1:${port}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const payload = response.headers.get('content-type')?.includes('application/json')
    ? await response.json()
    : await response.text();
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  return { status: response.status, body: payload };
}

describe('cursor-learnings API', () => {
  it('returns health status', async () => {
    const app = createApp();
    const { status, body } = await request(app, 'GET', '/health');
    assert.equal(status, 200);
    assert.deepEqual(body, { status: 'ok' });
  });

  it('creates and lists notes', async () => {
    const app = createApp();
    const created = await request(app, 'POST', '/api/notes', { text: 'Hello Cloud Agent' });
    assert.equal(created.status, 201);
    assert.equal(created.body.text, 'Hello Cloud Agent');

    const listed = await request(app, 'GET', '/api/notes');
    assert.equal(listed.status, 200);
    assert.equal(listed.body.length, 1);
    assert.equal(listed.body[0].text, 'Hello Cloud Agent');
  });

  it('rejects empty notes', async () => {
    const app = createApp();
    const { status, body } = await request(app, 'POST', '/api/notes', { text: '   ' });
    assert.equal(status, 400);
    assert.equal(body.error, 'text is required');
  });
});
