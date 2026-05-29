'use strict';

const Player = require('../models/Player');
const { success, error } = require('../utils/response');

async function getGlobalLeaderboard(req, res, next) {
  try {
    const type = req.query.type || 'ranked';
    const limit = Math.min(parseInt(req.query.limit) || 100, 500);
    const country = req.query.country;

    let sortField, filter = { isActive: true };
    if (type === 'ranked')  sortField = { 'rank.rankPoints': -1 };
    else if (type === 'level') sortField = { level: -1, xp: -1 };
    else if (type === 'kills') sortField = { 'globalStats.totalKills': -1 };
    else return error(res, 'Invalid leaderboard type. Use: ranked, level, kills.', 400);

    if (country) filter.country = country.toUpperCase();

    const players = await Player.find(filter)
      .select('username displayName avatarUrl country level rank globalStats')
      .sort(sortField)
      .limit(limit);

    const ranked = players.map((p, i) => ({ position: i + 1, ...p.toObject() }));
    return success(res, ranked);
  } catch (err) { next(err); }
}

async function getPlayerRank(req, res, next) {
  try {
    const player = await Player.findOne({ username: req.params.username });
    if (!player) return error(res, 'Player not found.', 404);

    const globalPosition = await Player.countDocuments({
      'rank.rankPoints': { $gt: player.rank.rankPoints },
      isActive: true,
    }) + 1;

    const countryPosition = player.country ? await Player.countDocuments({
      country: player.country,
      'rank.rankPoints': { $gt: player.rank.rankPoints },
      isActive: true,
    }) + 1 : null;

    return success(res, {
      username: player.username,
      rankPoints: player.rank.rankPoints,
      tier: player.rank.tier,
      globalPosition,
      countryPosition,
    });
  } catch (err) { next(err); }
}

module.exports = { getGlobalLeaderboard, getPlayerRank };
