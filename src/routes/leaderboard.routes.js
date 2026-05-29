'use strict';

const router = require('express').Router();
const { getGlobalLeaderboard, getPlayerRank } = require('../controllers/leaderboard.controller');

router.get('/', getGlobalLeaderboard);
router.get('/rank/:username', getPlayerRank);

module.exports = router;
