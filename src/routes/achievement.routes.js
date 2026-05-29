'use strict';

const router = require('express').Router();
const { Achievement, PlayerAchievement } = require('../models/Achievement');
const Player = require('../models/Player');
const { authenticate } = require('../middleware/auth.middleware');
const { success, created, error } = require('../utils/response');

router.get('/', async (req, res, next) => {
  try {
    const achievements = await Achievement.find({ isActive: true }).sort({ rarity: 1, category: 1 });
    return success(res, achievements);
  } catch (err) { next(err); }
});

router.post('/unlock', authenticate, async (req, res, next) => {
  try {
    const { achievementKey, targetPlayerId } = req.body;
    const achievement = await Achievement.findOne({ key: achievementKey, isActive: true });
    if (!achievement) return error(res, 'Achievement not found.', 404);

    const playerId = targetPlayerId || req.player._id;
    const existing = await PlayerAchievement.findOne({ playerId, achievementId: achievement._id });
    if (existing) return error(res, 'Achievement already unlocked.', 409);

    await PlayerAchievement.create({ playerId, achievementId: achievement._id });
    if (achievement.xpReward > 0) {
      await Player.findByIdAndUpdate(playerId, { $inc: { xp: achievement.xpReward } });
    }
    return created(res, { achievement: achievement.toObject() }, `Achievement unlocked: ${achievement.title}`);
  } catch (err) { next(err); }
});

module.exports = router;
