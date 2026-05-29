'use strict';

const jwt = require('jsonwebtoken');
const Player = require('../models/Player');
const { error } = require('../utils/response');

async function authenticate(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return error(res, 'Authentication required.', 401);
  try {
    const { playerId } = jwt.verify(auth.split(' ')[1], process.env.JWT_SECRET);
    const player = await Player.findById(playerId).select('-passwordHash');
    if (!player || !player.isActive) return error(res, 'Player not found.', 401);
    req.player = player;
    next();
  } catch { return error(res, 'Invalid token.', 401); }
}

module.exports = { authenticate };
