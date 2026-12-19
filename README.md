# @fangluw/arcade-core

Game rules for Carmen's Arcade as plain, pure functions: 2048, Battleship and Liar's Dice.
No DOM, no Node APIs, no framework, no dependencies. The arcade's SvelteKit frontend and
its Hono API both install this package, so they always agree on the rules.

The whole package is written in TypeScript (`strict`, no `any`) and ships its type files
(`.d.ts`) for both entry points.

## Install

```bash
npm install @fangluw/arcade-core
```

## Liar's Dice

```ts
import { newGame, joinGame, startGame, placeBid, callLiar, viewFor } from '@fangluw/arcade-core/liars-dice';
```

The four required functions:

- `rollDice(count, random?)` rolls `count` dice from 1 to 6.
- `isHigherBid(bid, previousBid)` is `true` if `bid` raises `previousBid`.
- `countMatching(allDice, face)` counts dice showing `face`, plus wild ones.
- `resolveChallenge(bid, allDice)` returns `{ count, bidHolds }`.

A whole game: `newGame`, `joinGame`, `startGame`, `placeBid`, `callLiar` and `forfeit`
each take a game and return `{ ok: true, game }` or `{ ok: false, reason, error }`. They
never change the game you pass in. `viewFor(game, playerId, online)` returns what one
player may see: their own dice, everyone's dice counts, and who is connected.

**Variant:** 5 dice each; ones are wild, so bids are on faces 2 to 6; a bid raises the
quantity, or keeps it and raises the face; 3 to 6 players; a player missing on their turn
for `GRACE_SECONDS` (30) forfeits.

### The socket protocol

The messages the frontend and API send each other are defined here as types, so both
sides import one contract and the compiler flags any mismatch:

```ts
import type { ClientMessage, ServerMessage } from '@fangluw/arcade-core/liars-dice';
import { parseClientMessage, CLOSE_CODES } from '@fangluw/arcade-core/liars-dice';
```

- `ClientMessage`: `auth`, `start`, `bid`, `liar`. Each is `{ type, payload }`.
- `ServerMessage`: `state` (a `GameView`) or `error` (`{ code, message }`).
- `parseClientMessage(raw)` turns socket text into a `ClientMessage`, or `null`.

## 2048 and Battleship

```ts
import { move, spawn, createRng, createRandomBoard, updateBoard } from '@fangluw/arcade-core';
import type { Board, Direction, BattleshipBoard, Ship } from '@fangluw/arcade-core';
```

The functions also check their input at runtime, so plain JavaScript callers get clear
errors instead of wrong answers.

See `CHANGELOG.md` for every function.

## Working on it

```bash
npm install     # also builds dist/
npm run check   # tsc --noEmit
npm run build   # compiles src/ to dist/ with .d.ts files
npm publish     # builds first, then publishes
```

## Versions

This package follows semantic versioning, so the frontend and API can adopt updates
safely: a patch fixes bugs, a minor version only adds things, and a major version (like
2.0.0) may change existing behaviour and lists what changed under "Breaking" in
`CHANGELOG.md`. Both apps depend on `^2.0.0`, so they pick up compatible updates and
never a breaking one by surprise.
