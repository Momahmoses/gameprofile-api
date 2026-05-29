'use strict';

const Player = require('../models/Player');
const Match = require('../models/Match');
const { PlayerAchievement } = require('../models/Achievement');
const { success, error, paginated } = require('../utils/response');

async function getProfile(req, res, next) {
  try {
    const player = await Player.findOne({ username: req.params.username })
      .select('-passwordHash -email');
    if (!player) return error(res, 'Player not found.', 404);
    return success(res, player);
  } catch (err) { next(err); }
}

async function getMyProfile(req, res, next) {
  return success(res, req.player.toSafeObject());
}

async function updateProfile(req, res, next) {
  try {
    const allowed = ['displayName', 'avatarUrl', 'bannerUrl', 'country'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    const player = await Player.findByIdAndUpdate(req.player._id, updates, { new: true }).select('-passwordHash');
    return success(res, player, 'Profile updated.');
  } catch (err) { next(err); }
}

async function getMatchHistory(req, res, next) {
  try {
    const player = await Player.findOne({ username: req.params.username });
    if (!player) return error(res, 'Player not found.', 404);

    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);
    const skip = (page - 1) * limit;
    const gameMode = req.query.mode;

    const filter = { 'players.playerId': player._id };
    if (gameMode) filter.gameMode = gameMode;

    const [matches, total] = await Promise.all([
      Match.find(filter).sort({ completedAt: -1 }).skip(skip).limit(limit),
      Match.countDocuments(filter),
    ]);

    const enriched = matches.map((m) => {
      const me = m.players.find((p) => p.playerId.equals(player._id));
      return { matchId: m._id, gameMode: m.gameMode, map: m.map, duration: m.duration, completedAt: m.completedAt, myStats: me };
    });

    return paginated(res, enriched, { page, limit, total, pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
}

async function getAchievements(req, res, next) {
  try {
    const player = await Player.findOne({ username: req.params.username });
    if (!player) return error(res, 'Player not found.', 404);
    const achievements = await PlayerAchievement.find({ playerId: player._id })
      .populate('achievementId', 'title description iconUrl category xpReward rarity')
      .sort({ unlockedAt: -1 });
    return success(res, achievements);
  } catch (err) { next(err); }
}

module.exports = { getProfile, getMyProfile, updateProfile, getMatchHistory, getAchievements };
