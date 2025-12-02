const assert = require('node:assert');
const http = require('node:http');
const test = require('node:test');

// Ensure the server picks up predictable values
process.env.APP_MESSAGE = 'Hello from Kubernetes!';
process.env.APP_ENV = 'test';

const { createServer } = require('../src/server');

const request = (path) =>
  new Promise((resolve, reject) => {
    http.get(path, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk.toString();
      });
      res.on('end', () => resolve({ statusCode: res.statusCode, body: data }));
    }).on('error', reject);
  });

test('responds with greeting and env', async () => {
  const server = createServer().listen(0);
  const port = server.address().port;
  const url = `http://127.0.0.1:${port}/`;

  const res = await request(url);

  assert.strictEqual(res.statusCode, 200);
  assert.match(res.body, /Hello from Kubernetes!/);
  assert.match(res.body, /\(env: test\)/);

  server.close();
});

test('exposes health endpoint', async () => {
  const server = createServer().listen(0);
  const port = server.address().port;
  const url = `http://127.0.0.1:${port}/healthz`;

  const res = await request(url);

  assert.strictEqual(res.statusCode, 200);
  assert.ok(res.body.includes('"status":"ok"'));

  server.close();
});
