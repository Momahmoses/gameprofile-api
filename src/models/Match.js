'use strict';

const mongoose = require('mongoose');

const matchPlayerSchema = new mongoose.Schema({
  playerId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Player', required: true },
  username:    String,
  team:        { type: String, enum: ['team_a', 'team_b', 'solo'] },
  kills:       { type: Number, default: 0 },
  deaths:      { type: Number, default: 0 },
  assists:     { type: Number, default: 0 },
  score:       { type: Number, default: 0 },
  playtime:    { type: Number, default: 0 },
  result:      { type: String, enum: ['win', 'loss', 'draw'] },
  mvp:         { type: Boolean, default: false },
  rankPointsGained: { type: Number, default: 0 },
}, { _id: false });

const matchSchema = new mongoose.Schema({
  gameMode:   { type: String, required: true, enum: ['ranked', 'casual', 'tournament', 'custom'] },
  map:        { type: String, required: true },
  region:     { type: String, required: true },
  duration:   { type: Number, required: true },   // seconds
  winner:     { type: String, enum: ['team_a', 'team_b', 'draw'] },
  players:    [matchPlayerSchema],
  teamAScore: { type: Number, default: 0 },
  teamBScore: { type: Number, default: 0 },
  serverIp:   String,
  completedAt:{ type: Date, default: Date.now },
}, { timestamps: true });

matchSchema.index({ 'players.playerId': 1, completedAt: -1 });
matchSchema.index({ gameMode: 1, completedAt: -1 });

module.exports = mongoose.model('Match', matchSchema);
