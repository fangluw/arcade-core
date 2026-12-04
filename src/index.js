export { DIRECTIONS, WIN_TILE, createBoard, emptyCells, hasWon } from './board.js';
export { move, score, canMove, hasMoves, slide } from './moves.js';
export { FOUR_CHANCE, spawn, newGame } from './spawn.js';
export { createRng } from './random.js';

export {
	BATTLESHIP_SIZE,
	FLEET,
	SHIP_DIRECTIONS,
	coordinateLabel,
	isPlaced,
	shipCells
} from './battleship/fleet.js';
export {
	createEmptyShots,
	hideAfloatShips,
	isGameComplete,
	isSunk,
	isValidShot,
	shipAt,
	updateBoard
} from './battleship/board.js';
export { createRandomBoard } from './battleship/placement.js';
