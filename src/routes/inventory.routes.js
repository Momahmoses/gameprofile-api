'use strict';

const router = require('express').Router();
const ctrl = require('../controllers/inventory.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.use(authenticate);
router.get('/', ctrl.getInventory);
router.post('/purchase', ctrl.purchaseItem);
router.post('/equip', ctrl.equipItem);

module.exports = router;
