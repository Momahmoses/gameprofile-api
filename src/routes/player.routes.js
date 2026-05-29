'use strict';

const router = require('express').Router();
const ctrl = require('../controllers/player.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.get('/me', authenticate, ctrl.getMyProfile);
router.patch('/me', authenticate, ctrl.updateProfile);
router.get('/:username', ctrl.getProfile);
router.get('/:username/matches', ctrl.getMatchHistory);
router.get('/:username/achievements', ctrl.getAchievements);

module.exports = router;
