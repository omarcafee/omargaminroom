const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

// Load .env from project root or server directory if present
dotenv.config();
dotenv.config({ path: path.resolve(__dirname, '../.env') });

// Ensure consistent local timezone (Egypt/Cairo by default) in cloud containers (UTC by default)
if (!process.env.TZ) {
  process.env.TZ = 'Africa/Cairo';
}

// Hardware Lock & Machine MAC Address Security Verification (auto-bypassed on cloud platforms)
const { verifyHardwareLock } = require('./engines/hardwareLock');
verifyHardwareLock();

// Initialize DB and Seed
const db = require('./db/database');
const { getDatabasePath } = require('./utils/vaultManager');
const seedDatabase = require('./db/seed');
seedDatabase();

// Express & Sockets
const app = express();
app.set('trust proxy', 1);
const server = http.createServer(app);

const rawCorsOrigin = process.env.CORS_ORIGIN || '*';
const corsOrigin = rawCorsOrigin === '*' ? '*' : rawCorsOrigin.split(',').map(s => s.trim()).filter(Boolean);

const io = new Server(server, {
  cors: {
    origin: corsOrigin,
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

const { initSockets } = require('./sockets/socketManager');
initSockets(io);

// Crash Recovery & State Preservation
const { recoverActiveSessionsOnStartup, registerShutdownHandlers } = require('./engines/recoveryEngine');
registerShutdownHandlers();
recoverActiveSessionsOnStartup();

// Middleware
app.use(cors({ origin: corsOrigin }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint (used by Railway / load balancers)
app.get('/api/health', (req, res) => {
  try {
    db.prepare('SELECT 1').get();
    res.json({
      success: true,
      status: 'ok',
      uptime: Math.round(process.uptime()),
      timezone: process.env.TZ,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ success: false, status: 'error', message: err.message });
  }
});

// Request logger
app.use((req, res, next) => {
  if (!req.url.startsWith('/api/notifications') && !req.url.startsWith('/api/sessions/calculate')) {
    // console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  }
  next();
});

// Mount Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/devices', require('./routes/devices'));
app.use('/api/groups', require('./routes/groups'));
app.use('/api/rooms', require('./routes/rooms'));
app.use('/api/sessions', require('./routes/sessions'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/products', require('./routes/products'));
app.use('/api/inventory', require('./routes/inventory'));
app.use('/api/invoices', require('./routes/invoices'));
app.use('/api/shifts', require('./routes/shifts'));
app.use('/api/cash-drawer', require('./routes/cashDrawer'));
app.use('/api/expenses', require('./routes/expenses'));
app.use('/api/customers', require('./routes/customers'));
app.use('/api/games', require('./routes/games'));
app.use('/api/maintenance', require('./routes/maintenance'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/users', require('./routes/users'));
app.use('/api/audit-logs', require('./routes/auditLogs'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/settings', require('./routes/settings'));

// Unknown API routes return JSON 404 instead of falling through to SPA HTML
app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: 'المسار المطلوب غير موجود' });
});

// Serve client production build if available
const clientDist = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get(/^(?!\/api|\/socket\.io).*/, (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
} else {
  console.warn(`[Warning] Client build directory not found at ${clientDist}. Run "npm run build" first.`);
  app.get('/', (req, res) => {
    res.status(503).send('PS Lounge API is running, but frontend build (client/dist) was not found. Run "npm run build".');
  });
}

// Global Error Handler (Arabic Localized)
app.use(require('./middleware/errorHandler'));

const PORT = Number(process.env.PORT) || 5001;

server.listen(PORT, '0.0.0.0', () => {
  console.log(`====================================================`);
  console.log(` PS Lounge Gaming Center Backend Server Running `);
  console.log(` Listening: http://0.0.0.0:${PORT}`);
  console.log(` Timezone: ${process.env.TZ}`);
  console.log(` Real-Time WebSockets: Active`);
  console.log(` Database: ${getDatabasePath()} (WAL Mode Enabled)`);
  console.log(`====================================================`);
});

module.exports = { app, server };
