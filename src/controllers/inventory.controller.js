'use strict';

const { Inventory, Item } = require('../models/Inventory');
const Player = require('../models/Player');
const { success, error } = require('../utils/response');

async function getInventory(req, res, next) {
  try {
    const inventory = await Inventory.findOne({ playerId: req.player._id })
      .populate('items.itemId', 'name type rarity imageUrl');
    if (!inventory) return error(res, 'Inventory not found.', 404);
    return success(res, inventory);
  } catch (err) { next(err); }
}

async function purchaseItem(req, res, next) {
  try {
    const { itemKey } = req.body;
    const item = await Item.findOne({ key: itemKey, isActive: true });
    if (!item) return error(res, 'Item not found.', 404);

    const player = await Player.findById(req.player._id);
    if (player.currency < item.price) return error(res, `Insufficient currency. Need ${item.price}, have ${player.currency}.`, 402);

    const inventory = await Inventory.findOne({ playerId: req.player._id });
    const alreadyOwned = inventory.items.some((i) => i.itemKey === itemKey);
    if (alreadyOwned) return error(res, 'You already own this item.', 409);

    await Promise.all([
      Inventory.findOneAndUpdate(
        { playerId: req.player._id },
        { $push: { items: { itemId: item._id, itemKey, source: 'purchase' } } }
      ),
      Player.findByIdAndUpdate(req.player._id, { $inc: { currency: -item.price } }),
    ]);

    return success(res, { item: item.toObject(), remainingCurrency: player.currency - item.price }, 'Item purchased.');
  } catch (err) { next(err); }
}

async function equipItem(req, res, next) {
  try {
    const { itemKey } = req.body;
    const inventory = await Inventory.findOne({ playerId: req.player._id })
      .populate('items.itemId', 'type key');
    const entry = inventory.items.find((i) => i.itemKey === itemKey);
    if (!entry) return error(res, 'Item not in your inventory.', 404);

    const itemType = entry.itemId?.type;
    if (!itemType) return error(res, 'Item data missing.', 400);

    await Inventory.findOneAndUpdate(
      { playerId: req.player._id },
      {
        $set: {
          [`equippedLoadout.${itemType}`]: itemKey,
          'items.$[elem].isEquipped': true,
        },
      },
      { arrayFilters: [{ 'elem.itemKey': itemKey }] }
    );

    return success(res, {}, `${itemKey} equipped.`);
  } catch (err) { next(err); }
}

module.exports = { getInventory, purchaseItem, equipItem };
