'use strict';

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const playerSchema = new mongoose.Schema({
  username:     { type: String, required: true, unique: true, trim: true, minlength: 3, maxlength: 24 },
  email:        { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  displayName:  { type: String, required: true, trim: true },
  avatarUrl:    { type: String, default: null },
  bannerUrl:    { type: String, default: null },
  country:      { type: String, maxlength: 2 },

  globalStats: {
    totalMatches:  { type: Number, default: 0 },
    wins:          { type: Number, default: 0 },
    losses:        { type: Number, default: 0 },
    draws:         { type: Number, default: 0 },
    totalKills:    { type: Number, default: 0 },
    totalDeaths:   { type: Number, default: 0 },
    totalPlaytime: { type: Number, default: 0 },    // minutes
    winRate:       { type: Number, default: 0 },     // auto-computed percentage
    kdRatio:       { type: Number, default: 0 },     // auto-computed
  },

  rank: {
    tier:        { type: String, enum: ['Bronze','Silver','Gold','Platinum','Diamond','Master','Grandmaster'], default: 'Bronze' },
    division:    { type: Number, min: 1, max: 4, default: 4 },
    rankPoints:  { type: Number, default: 0 },
    peakTier:    { type: String, default: 'Bronze' },
  },

  level:      { type: Number, default: 1, min: 1 },
  xp:         { type: Number, default: 0 },
  xpToNextLevel: { type: Number, default: 1000 },
  currency:   { type: Number, default: 500 },

  isActive:   { type: Boolean, default: true },
  lastSeenAt: { type: Date, default: Date.now },
}, { timestamps: true });

playerSchema.pre('save', async function (next) {
  if (this.isModified('passwordHash')) {
    this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
  }
  if (this.isModified('globalStats.wins') || this.isModified('globalStats.totalMatches')) {
    const m = this.globalStats.totalMatches;
    this.globalStats.winRate = m > 0 ? parseFloat(((this.globalStats.wins / m) * 100).toFixed(2)) : 0;
  }
  if (this.isModified('globalStats.totalKills') || this.isModified('globalStats.totalDeaths')) {
    const d = this.globalStats.totalDeaths;
    this.globalStats.kdRatio = d > 0 ? parseFloat((this.globalStats.totalKills / d).toFixed(2)) : this.globalStats.totalKills;
  }
  next();
});

playerSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

playerSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.passwordHash;
  delete obj.__v;
  return obj;
};

playerSchema.index({ 'rank.rankPoints': -1 });
playerSchema.index({ level: -1 });
playerSchema.index({ country: 1, 'rank.rankPoints': -1 });

module.exports = mongoose.model('Player', playerSchema);
