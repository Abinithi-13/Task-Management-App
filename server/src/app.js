const cors = require('cors');
const cookieParser = require('cookie-parser');
const express = require('express');
const { getDatabaseStatus } = require('./config/database');
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const app = express();
const clientOrigin = new URL(process.env.CLIENT_URL || 'http://localhost:5173').origin;

app.use(cors({ origin: clientOrigin, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get('/health', (_req, res) => {
  const database = getDatabaseStatus();
  const available = database === 'connected';
  res.status(available ? 200 : 503).json({
    status: available ? 'ok' : 'unavailable',
    server: 'running',
    database,
  });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/tasks', taskRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
