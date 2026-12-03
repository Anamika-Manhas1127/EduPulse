require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDatabase, getDatabaseStatus } = require('./config/db');
const { seedInitialData } = require('./utils/seedData');
const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

// CORS configuration for local dev and deployed frontend (Vercel)
const allowedOrigins = new Set([
  'https://edu-pulse-dun.vercel.app',
  ...(process.env.CLIENT_URL || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
]);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (
        allowedOrigins.has(origin) ||
        /^http:\/\/localhost:\d+$/.test(origin) ||
        /^http:\/\/127\.0\.0\.1:\d+$/.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS policy'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Health and database mode status endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'EduPulse Student Management API',
    timestamp: new Date().toISOString(),
    dbStatus: getDatabaseStatus(),
  });
});

// Application routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDatabase();
    await seedInitialData();

    app.listen(PORT, () => {
      const dbStatus = getDatabaseStatus();
      console.log(`=================================================`);
      console.log(`EduPulse Backend Server running on port ${PORT}`);
      console.log(`Storage Mode : ${dbStatus.mode.toUpperCase()}`);
      console.log(`Health Check : http://localhost:${PORT}/api/health`);
      console.log(`=================================================`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
