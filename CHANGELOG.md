# Changelog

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
