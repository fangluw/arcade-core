# Changelog

## 2.0.0 - 2026-12-18

### Breaking

- Ones are wild. `countMatching` and `resolveChallenge` now count ones toward every face,
  and `placeBid` refuses bids on ones.
- `startGame(game, playerId, online, random?)` takes the ids of the connected players. Any
  seated player can start once 3 are connected, and seats whose player has left are dropped.
- `viewFor(game, playerId, online?)` adds `connected` to each seat, and the view no longer
  has `canJoin` (opening a room's link joins it). `parseName` is removed.
- A finished game's `reveal` can be `null` (when the last opponent forfeited).

### Changed

- The whole package is now written in TypeScript, so both entry points ship type files
  (`.d.ts`). 2048 and Battleship behave exactly as before, including the runtime checks
  that help plain JavaScript callers.

### Added

- Types for 2048 (`Board`, `Direction`, `Cell`, `SlideResult`, `Rng`) and Battleship
  (`BattleshipBoard`, `Ship`, `PlacedShip`, `Shot`, `Square`), exported from the main entry.
- The socket protocol, as types: `ClientMessage`, `ServerMessage` and `ErrorCode`, plus
  `parseClientMessage(raw)` to validate incoming text and `CLOSE_CODES`.
- `forfeit(game, playerId)` for a player who doesn't come back in time, and `GRACE_SECONDS`.
- `smallestRaise(bid)`, `countsAs(die, face)`, `WILD` and `BID_FACES`.

## 1.3.0 - 2026-12-15

### Added

- Liar's Dice rules, written in TypeScript and imported from `@fangluw/arcade-core/liars-dice`:
  - `rollDice(count, random?)` rolls `count` dice from 1 to 6.
  - `isHigherBid(bid, previousBid)` is `true` if `bid` beats `previousBid`.
  - `countMatching(allDice, face)` counts the dice showing `face`.
  - `resolveChallenge(bid, allDice)` says whether a bid holds when someone calls liar.
  - `newGame`, `joinGame`, `startGame`, `placeBid`, `callLiar` and `viewFor` run a whole game.
- A `build` script that compiles the TypeScript into `dist/`. It also runs on `npm install`
  and before `npm publish`.

## 1.2.0 - 2026-11-30

### Added

- Battleship rules, used by both the arcade's API and its browser code:
  - `isValidShot(board, x, y)` is `true` if the square is on the board and hasn't been fired at.
  - `updateBoard(board, x, y)` returns a new board with the shot recorded as a hit or a miss.
  - `createRandomBoard(random?)` places the five ships at random. Pass `createRng(seed)` to
    get the same board every time.
  - `isGameComplete(board)` is `true` when no ships remain afloat.
- Helpers for those rules: `hideAfloatShips`, `shipAt`, `isSunk`, `shipCells`, `isPlaced`,
  `coordinateLabel`, `createEmptyShots`, `FLEET`, `BATTLESHIP_SIZE` and `SHIP_DIRECTIONS`.

### Changed

- `spawn()` now shares its random-number check with `createRandomBoard()`. Behaviour is the same.


## 1.1.0 - 2026-11-03

### Added

- `createRng(seed)`, a seeded random number generator. Pass it to `spawn()` or
  `newGame()` and the same seed with the same moves always gives the same tiles.


## 1.0.0 - 2026-11-03

### Added

- First release: `move`, `spawn`, `canMove`, `hasMoves` and `score`, plus
  `slide`, `newGame`, `createBoard`, `emptyCells` and `hasWon`.
