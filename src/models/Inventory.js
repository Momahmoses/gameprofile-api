'use strict';

const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  key:         { type: String, required: true, unique: true },
  name:        { type: String, required: true },
  description: String,
  type:        { type: String, enum: ['skin', 'weapon', 'emote', 'badge', 'bundle'], required: true },
  rarity:      { type: String, enum: ['common', 'rare', 'epic', 'legendary'], default: 'common' },
  price:       { type: Number, default: 0 },
  imageUrl:    String,
  isLimited:   { type: Boolean, default: false },
  isActive:    { type: Boolean, default: true },
}, { timestamps: true });

const inventorySchema = new mongoose.Schema({
  playerId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Player', required: true, unique: true },
  items: [{
    itemId:       { type: mongoose.Schema.Types.ObjectId, ref: 'Item' },
    itemKey:      String,
    acquiredAt:   { type: Date, default: Date.now },
    isEquipped:   { type: Boolean, default: false },
    source:       { type: String, enum: ['purchase', 'reward', 'achievement', 'gift'], default: 'purchase' },
  }],
  equippedLoadout: {
    skin:   String,
    weapon: String,
    emote:  String,
    badge:  String,
  },
}, { timestamps: true });

inventorySchema.index({ playerId: 1 });

module.exports = {
  Item: mongoose.model('Item', itemSchema),
  Inventory: mongoose.model('Inventory', inventorySchema),
};
