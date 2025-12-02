const http = require('http');

const MESSAGE = process.env.APP_MESSAGE || 'Hello from Kubernetes!';
const APP_ENV = process.env.APP_ENV || 'local';

function createServer() {
  return http.createServer((req, res) => {
    if (req.url === '/healthz' || req.url === '/readyz') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok', env: APP_ENV }));
      return;
    }

    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end(`${MESSAGE} (env: ${APP_ENV})`);
  });
}

module.exports = { createServer };
