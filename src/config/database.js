'use strict';

const mongoose = require('mongoose');
const logger = require('../utils/logger');

async function connect() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/gameprofile_db';
  await mongoose.connect(uri, { maxPoolSize: 10, serverSelectionTimeoutMS: 5000 });
  logger.info('MongoDB connected.');
  mongoose.connection.on('error', (err) => logger.error('MongoDB error:', err));
}

module.exports = { connect };
