'use strict';

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const logger = require('./utils/logger');

const authRoutes = require('./routes/auth.routes');
const playerRoutes = require('./routes/player.routes');
const matchRoutes = require('./routes/match.routes');
const leaderboardRoutes = require('./routes/leaderboard.routes');
const inventoryRoutes = require('./routes/inventory.routes');
const achievementRoutes = require('./routes/achievement.routes');
const { errorHandler, notFound } = require('./middleware/error.middleware');

const app = express();
app.use(helmet());
app.use(compression());
app.use(cors({ origin: (process.env.ALLOWED_ORIGINS || '').split(','), credentials: true }));
app.use(express.json());
app.use(morgan('combined', { stream: { write: (m) => logger.http(m.trim()) } }));
app.use('/api/', rateLimit({ windowMs: 900000, max: 200, standardHeaders: true, legacyHeaders: false }));

app.get('/health', (_, res) =>
  res.json({ status: 'ok', service: 'gameprofile-api', timestamp: new Date().toISOString() })
);

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/players', playerRoutes);
app.use('/api/v1/matches', matchRoutes);
app.use('/api/v1/leaderboard', leaderboardRoutes);
app.use('/api/v1/inventory', inventoryRoutes);
app.use('/api/v1/achievements', achievementRoutes);

app.use(notFound);
app.use(errorHandler);
module.exports = app;
