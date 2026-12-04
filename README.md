# @fangluw/arcade-core

Game logic for 2048 and Battleship as plain JavaScript functions. No dependencies, no DOM,
no framework, so the same code runs in the browser, in SvelteKit and in a Node API.

## Install

```bash
npm install @fangluw/arcade-core
```

## 2048

```js
import { newGame, move, spawn, canMove, hasMoves } from '@fangluw/arcade-core';

let board = newGame();

if (canMove(board, 'left')) {
	board = spawn(move(board, 'left'));
}

console.log(hasMoves(board));
```

A board is an array of rows, and `0` is an empty square.

- `move(board, direction)` slides every tile as far as it can go and merges equal neighbours once each.
- `spawn(board, rng?)` puts a 2 or a 4 in a random empty square. Pass your own `rng` to control the randomness.
- `canMove(board, direction)` is `true` if that move would change the board.
- `hasMoves(board)` is `false` when no move is left and the game is over.
- `newGame(rng?)` returns a 4x4 board with two tiles on it.
- `score(board, direction)` is the number of points that move would earn.
- `createRng(seed)` returns a seeded random function, so the same seed gives the same game.

`direction` is `'up'`, `'down'`, `'left'` or `'right'`.

Also exported: `slide`, `createBoard`, `emptyCells`, `hasWon`, `DIRECTIONS`,
`WIN_TILE` and `FOUR_CHANCE`.

## Battleship

```js
import {
	createRandomBoard,
	isValidShot,
	updateBoard,
	isGameComplete,
	hideAfloatShips
} from '@fangluw/arcade-core';

let board = createRandomBoard(); // one player's fleet, nothing fired at yet

if (isValidShot(board, 2, 6)) {
	board = updateBoard(board, 2, 6); // a new board; board.shots[6][2] is 'hit' or 'miss'
}

console.log(isGameComplete(board)); // true once every ship is sunk

const whatTheOpponentSees = hideAfloatShips(board);
```

A board holds one player's fleet and every shot fired at it:

```js
{
	ships: [
		{ name: 'carrier', length: 5, x: 0, y: 3, direction: 'horizontal' },
		// ...battleship (4), cruiser (3), submarine (3), destroyer (2)
	],
	shots: [[null, 'miss', ...], ...] // shots[y][x]: null, 'hit' or 'miss'
}
```

`x` is the column and `y` is the row, both from 0 to 9. A ship's `x` and `y` are its left
or top square. A ship with no `x`, `y` and `direction` is hidden: you know it exists, not
where it is.

- `isValidShot(board, x, y)` is `true` if the square is on the board and hasn't been fired at yet.
- `updateBoard(board, x, y)` returns a NEW board with the shot recorded as a hit or a miss. It throws if the shot isn't valid.
- `createRandomBoard(random?)` returns a board with all five ships placed at random, horizontal or vertical, never overlapping or off the edge. Pass `createRng(seed)` to get the same board every time.
- `isGameComplete(board)` is `true` when no ships remain afloat.
- `hideAfloatShips(board)` returns the board as an opponent may see it: every shot and every sunk ship, but only the name and length of ships still afloat. `isValidShot` and `isGameComplete` work on it too.
- `shipAt(board, x, y)` is the ship on that square, or `null`.
- `isSunk(board, ship)` is `true` when every square of the ship has been hit.
- `shipCells(ship)` lists the squares a ship covers, bow to stern.
- `coordinateLabel(x, y)` names a square the way players say it: `coordinateLabel(2, 6)` is `'C7'`.

Also exported: `FLEET`, `BATTLESHIP_SIZE`, `SHIP_DIRECTIONS`, `isPlaced` and `createEmptyShots`.

## License

MIT
