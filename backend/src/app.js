const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const { env } = require('./config/env');

const app = express();

app.use(helmet());
app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

app.use('/api', rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
}));

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'api', ts: new Date().toISOString() }));

const authRoutes = require('./modules/auth/routes');
const complaintRoutes = require('./modules/complaints/routes');
const uploadRoutes = require('./modules/uploads/routes');
const adminRoutes = require('./modules/admin/routes');
const workerRoutes = require('./modules/worker/routes');
const chatRoutes = require('./modules/chat/routes'); // NEW

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/complaints', complaintRoutes);
app.use('/api/v1/uploads', uploadRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/worker', workerRoutes);
app.use('/api/v1/chat', chatRoutes); // NEW

app.use((req, res) => res.status(404).json({ success: false, error: 'Route not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ success: false, error: env.NODE_ENV === 'production' ? 'Internal error' : err.message });
});

module.exports = { app };