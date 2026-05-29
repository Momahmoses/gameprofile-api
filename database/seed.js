'use strict';

require('dotenv').config();
const mongoose = require('mongoose');
const { Achievement } = require('../src/models/Achievement');
const { Item } = require('../src/models/Inventory');

const achievements = [
  { key: 'first_blood',   title: 'First Blood',     description: 'Get your first kill.',          category: 'combat',      xpReward: 100,  rarity: 'common' },
  { key: 'kill_10',       title: 'On A Roll',        description: 'Get 10 kills in one match.',    category: 'combat',      xpReward: 250,  rarity: 'rare' },
  { key: 'win_streak_5',  title: 'Unstoppable',      description: 'Win 5 matches in a row.',       category: 'progression', xpReward: 500,  rarity: 'epic' },
  { key: 'reach_gold',    title: 'Gold Standard',    description: 'Reach Gold rank.',              category: 'progression', xpReward: 750,  rarity: 'rare' },
  { key: 'reach_diamond', title: 'Diamond Mind',     description: 'Reach Diamond rank.',           category: 'progression', xpReward: 1500, rarity: 'epic' },
  { key: 'reach_gm',      title: 'Grandmaster',      description: 'Reach Grandmaster rank.',       category: 'progression', xpReward: 5000, rarity: 'legendary' },
  { key: 'mvp_first',     title: 'Star Player',      description: 'Earn your first MVP.',          category: 'combat',      xpReward: 200,  rarity: 'common' },
  { key: 'social_100',    title: 'Legend',           description: 'Reach 100 matches played.',     category: 'social',      xpReward: 300,  rarity: 'common' },
];

const items = [
  { key: 'skin_default',   name: 'Default Skin',      type: 'skin',   rarity: 'common',    price: 0 },
  { key: 'skin_chrome',    name: 'Chrome Warrior',    type: 'skin',   rarity: 'rare',      price: 800 },
  { key: 'skin_phantom',   name: 'Phantom Elite',     type: 'skin',   rarity: 'epic',      price: 1500 },
  { key: 'skin_galaxy',    name: 'Galaxy Destroyer',  type: 'skin',   rarity: 'legendary', price: 3000 },
  { key: 'weapon_plasma',  name: 'Plasma Rifle',      type: 'weapon', rarity: 'rare',      price: 600 },
  { key: 'weapon_nova',    name: 'Nova Cannon',       type: 'weapon', rarity: 'epic',      price: 1200 },
  { key: 'emote_dab',      name: 'Victory Dab',       type: 'emote',  rarity: 'common',    price: 200 },
  { key: 'emote_dance',    name: 'Champion Dance',    type: 'emote',  rarity: 'rare',      price: 500 },
  { key: 'badge_veteran',  name: 'Veteran Badge',     type: 'badge',  rarity: 'common',    price: 100 },
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/gameprofile_db');
  console.log('Connected. Seeding...');
  await Achievement.deleteMany({});
  await Item.deleteMany({});
  await Achievement.insertMany(achievements);
  await Item.insertMany(items);
  console.log(`Seeded ${achievements.length} achievements and ${items.length} items.`);
  await mongoose.disconnect();
}

seed().catch((err) => { console.error(err); process.exit(1); });
