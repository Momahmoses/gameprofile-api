'use strict';

const router = require('express').Router();
const { reportMatch, getMatch } = require('../controllers/match.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.post('/', authenticate, reportMatch);
router.get('/:matchId', getMatch);

module.exports = router;
