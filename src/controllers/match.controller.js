'use strict';

const Match = require('../models/Match');
const Player = require('../models/Player');
const { success, created, error } = require('../utils/response');

const RANK_TIERS = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Master', 'Grandmaster'];
const XP_PER_LEVEL = 1000;

function calculateRankPoints(result, gameMode) {
  if (gameMode !== 'ranked') return 0;
  if (result === 'win') return Math.floor(Math.random() * 15) + 20;
  if (result === 'draw') return 5;
  return -(Math.floor(Math.random() * 10) + 10);
}

function computeTier(rankPoints) {
  if (rankPoints >= 3000) return 'Grandmaster';
  if (rankPoints >= 2400) return 'Master';
  if (rankPoints >= 1800) return 'Diamond';
  if (rankPoints >= 1200) return 'Platinum';
  if (rankPoints >= 600)  return 'Gold';
  if (rankPoints >= 200)  return 'Silver';
  return 'Bronze';
}

async function reportMatch(req, res, next) {
  try {
    const { gameMode, map, region, duration, winner, players, teamAScore, teamBScore } = req.body;
    if (!players?.length) return error(res, 'Players array is required.', 400);

    const rpChanges = players.map((p) => ({
      ...p,
      rankPointsGained: calculateRankPoints(p.result, gameMode),
    }));

    const match = await Match.create({
      gameMode, map, region, duration, winner,
      teamAScore, teamBScore, players: rpChanges,
      completedAt: new Date(),
    });

    await Promise.all(rpChanges.map(async (p) => {
      const player = await Player.findById(p.playerId);
      if (!player) return;

      const xpGained = p.result === 'win' ? 150 : p.result === 'draw' ? 75 : 50;
      const newXp = player.xp + xpGained;
      const newLevel = Math.floor(newXp / XP_PER_LEVEL) + 1;
      const newRankPoints = Math.max(0, (player.rank.rankPoints || 0) + p.rankPointsGained);
      const newTier = computeTier(newRankPoints);

      await Player.findByIdAndUpdate(player._id, {
        $inc: {
          'globalStats.totalMatches': 1,
          [`globalStats.${p.result === 'win' ? 'wins' : p.result === 'loss' ? 'losses' : 'draws'}`]: 1,
          'globalStats.totalKills': p.kills || 0,
          'globalStats.totalDeaths': p.deaths || 0,
          'globalStats.totalPlaytime': Math.round(duration / 60),
        },
        $set: {
          xp: newXp,
          level: newLevel,
          'rank.rankPoints': newRankPoints,
          'rank.tier': newTier,
          'rank.peakTier': RANK_TIERS.indexOf(newTier) > RANK_TIERS.indexOf(player.rank.peakTier)
            ? newTier : player.rank.peakTier,
          lastSeenAt: new Date(),
        },
      });

      const total = (player.globalStats.totalMatches || 0) + 1;
      const wins = (player.globalStats.wins || 0) + (p.result === 'win' ? 1 : 0);
      const kills = (player.globalStats.totalKills || 0) + (p.kills || 0);
      const deaths = (player.globalStats.totalDeaths || 0) + (p.deaths || 0);
      await Player.findByIdAndUpdate(player._id, {
        $set: {
          'globalStats.winRate': total > 0 ? parseFloat(((wins / total) * 100).toFixed(2)) : 0,
          'globalStats.kdRatio': deaths > 0 ? parseFloat((kills / deaths).toFixed(2)) : kills,
        },
      });
    }));

    return created(res, { matchId: match._id }, 'Match reported and stats updated.');
  } catch (err) { next(err); }
}

async function getMatch(req, res, next) {
  try {
    const match = await Match.findById(req.params.matchId)
      .populate('players.playerId', 'username displayName avatarUrl rank.tier');
    if (!match) return error(res, 'Match not found.', 404);
    return success(res, match);
  } catch (err) { next(err); }
}

module.exports = { reportMatch, getMatch };
