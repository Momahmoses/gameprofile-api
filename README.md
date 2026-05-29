# GameProfile API

A production-grade **game player profile and stats management system** inspired by EA Games, built with **Node.js**, **Express**, and **MongoDB**. Solves the engineering challenges of running a competitive gaming backend: real-time stat tracking across matches, automated rank progression, leaderboards with positional awareness, achievement unlocking with XP rewards, and an in-game economy with item purchases and loadout management.

## Problem Statement

Competitive games need a trusted backend that players cannot manipulate: match results must be validated and stats updated atomically, rank tiers must advance or decline based on objective performance, leaderboards must reflect real-time standings, and in-game purchases must prevent negative currency and duplicate item ownership. GameProfile API solves all of these without exposing stat manipulation vectors to clients.

## Features

- **Player Profiles** — Username, rank tier, global stats (K/D, win rate, playtime), level/XP progression
- **Match Reporting** — Server-side match ingestion; stats auto-calculated and applied to all participants
- **Rank System** — 7 tiers (Bronze → Grandmaster) with rank point calculation per match result
- **XP & Levelling** — XP awarded per match, level computed automatically from cumulative XP
- **Leaderboards** — Global & country leaderboards sortable by rank points, level, or total kills; positional rank query per player
- **Achievements** — 8 seeded achievements with rarity tiers and XP rewards; unlock endpoint with duplicate prevention
- **Inventory & Store** — In-game item catalogue, currency-based purchases with balance validation, loadout equipping
- **Match History** — Full per-player match log filterable by game mode with pagination

## Tech Stack

| Layer      | Technology              |
|------------|-------------------------|
| Runtime    | Node.js 18+             |
| Framework  | Express 4               |
| Database   | MongoDB 7+ (Mongoose 8) |
| Auth       | JWT                     |
| Logging    | Winston                 |

## Getting Started

```bash
git clone https://github.com/Momahmoses/gameprofile-api.git
cd gameprofile-api
npm install
cp .env.example .env

npm run seed     # Seeds achievements and store items
npm run dev
```

Server starts on `http://localhost:5005`.

## API Reference

### Auth
| Method | Endpoint                | Description        |
|--------|-------------------------|--------------------|
| POST   | `/api/v1/auth/register` | Create player account |
| POST   | `/api/v1/auth/login`    | Login              |

### Players
| Method | Endpoint                            | Description              |
|--------|-------------------------------------|--------------------------|
| GET    | `/api/v1/players/me`                | My profile               |
| PATCH  | `/api/v1/players/me`                | Update profile           |
| GET    | `/api/v1/players/:username`         | Public player profile    |
| GET    | `/api/v1/players/:username/matches` | Match history            |
| GET    | `/api/v1/players/:username/achievements` | Unlocked achievements |

### Matches
| Method | Endpoint                   | Description                      |
|--------|----------------------------|----------------------------------|
| POST   | `/api/v1/matches`          | Report match + update all stats  |
| GET    | `/api/v1/matches/:matchId` | Get match details                |

### Leaderboard
| Method | Endpoint                           | Description                  |
|--------|------------------------------------|------------------------------|
| GET    | `/api/v1/leaderboard?type=ranked`  | Global leaderboard           |
| GET    | `/api/v1/leaderboard/rank/:username` | Player global/country rank |

### Inventory & Store
| Method | Endpoint                       | Description              |
|--------|--------------------------------|--------------------------|
| GET    | `/api/v1/inventory`            | My inventory             |
| POST   | `/api/v1/inventory/purchase`   | Buy item from store      |
| POST   | `/api/v1/inventory/equip`      | Equip item to loadout    |

### Achievements
| Method | Endpoint                      | Description                |
|--------|-------------------------------|----------------------------|
| GET    | `/api/v1/achievements`        | List all achievements      |
| POST   | `/api/v1/achievements/unlock` | Unlock an achievement      |

## Rank Tier System

| Tier         | Points Required |
|--------------|----------------|
| Bronze       | 0              |
| Silver       | 200            |
| Gold         | 600            |
| Platinum     | 1,200          |
| Diamond      | 1,800          |
| Master       | 2,400          |
| Grandmaster  | 3,000          |

## Architecture

```
src/
├── config/       # Mongoose connection
├── controllers/  # auth, player, match, leaderboard, inventory
├── middleware/   # JWT auth, error handler
├── models/       # Player, Match, Achievement, Inventory, Item
├── routes/       # All Express routers
└── utils/        # Winston logger, response helpers
database/
└── seed.js       # Seeds achievements + store items
```

## License

MIT — MOMAH MOSES .C.
