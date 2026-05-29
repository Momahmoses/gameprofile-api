'use strict';

const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema({
  key:         { type: String, required: true, unique: true },
  title:       { type: String, required: true },
  description: { type: String, required: true },
  iconUrl:     String,
  category:    { type: String, enum: ['combat', 'social', 'progression', 'seasonal', 'special'], required: true },
  xpReward:    { type: Number, default: 0 },
  rarity:      { type: String, enum: ['common', 'rare', 'epic', 'legendary'], default: 'common' },
  isActive:    { type: Boolean, default: true },
}, { timestamps: true });

const playerAchievementSchema = new mongoose.Schema({
  playerId:      { type: mongoose.Schema.Types.ObjectId, ref: 'Player', required: true, index: true },
  achievementId: { type: mongoose.Schema.Types.ObjectId, ref: 'Achievement', required: true },
  unlockedAt:    { type: Date, default: Date.now },
  progress:      { type: Number, default: 100 },
}, { timestamps: true });

playerAchievementSchema.index({ playerId: 1, achievementId: 1 }, { unique: true });

module.exports = {
  Achievement: mongoose.model('Achievement', achievementSchema),
  PlayerAchievement: mongoose.model('PlayerAchievement', playerAchievementSchema),
};
