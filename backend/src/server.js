const { app } = require('./app');
const { env } = require('./config/env');
const { pingDb } = require('./config/db');
const http = require('http');
const { initSocket } = require('./realtime/socket');

(async () => {
  try {
    await pingDb();
    console.log('✅ MySQL connected');
  } catch (e) {
    console.error('❌ MySQL connection failed:', e.message);
    process.exit(1);
  }

  const server = http.createServer(app);
  initSocket(server); // Initialize Socket.IO

  server.listen(env.PORT, () => {
    console.log(`🚀 API listening on http://localhost:${env.PORT}`);
  });
})();