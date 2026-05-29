'use strict';

const jwt = require('jsonwebtoken');
const Player = require('../models/Player');
const { Inventory } = require('../models/Inventory');
const { success, created, error } = require('../utils/response');

const sign = (playerId) =>
  jwt.sign({ playerId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

async function register(req, res, next) {
  try {
    const { username, email, password, displayName, country } = req.body;
    const existing = await Player.findOne({ $or: [{ email }, { username }] });
    if (existing) return error(res, 'Username or email already taken.', 409);

    const player = await Player.create({ username, email, passwordHash: password, displayName, country });
    await Inventory.create({ playerId: player._id, items: [] });

    return created(res, { player: player.toSafeObject(), token: sign(player._id) }, 'Player account created.');
  } catch (err) { next(err); }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const player = await Player.findOne({ email, isActive: true }).select('+passwordHash');
    if (!player || !(await player.comparePassword(password))) return error(res, 'Invalid credentials.', 401);
    await Player.findByIdAndUpdate(player._id, { lastSeenAt: new Date() });
    return success(res, { player: player.toSafeObject(), token: sign(player._id) }, 'Login successful.');
  } catch (err) { next(err); }
}

module.exports = { register, login };
