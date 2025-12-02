const { createServer } = require('./src/server');

const PORT = process.env.PORT || 8080;

const server = createServer();

server.listen(PORT, () => {
  // Log minimal startup message for debugging
  console.log(`Server listening on port ${PORT}`);
});
