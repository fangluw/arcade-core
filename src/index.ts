export { DIRECTIONS, WIN_TILE, createBoard, emptyCells, hasWon } from './board.js';
export type { Board, Cell, Direction } from './board.js';
export { move, score, canMove, hasMoves, slide } from './moves.js';
export type { SlideResult, TileMerge, TileMove } from './moves.js';
export { FOUR_CHANCE, spawn, newGame } from './spawn.js';
export { createRng } from './random.js';
export type { Rng } from './random.js';

export {
	BATTLESHIP_SIZE,
	FLEET,
	SHIP_DIRECTIONS,
	coordinateLabel,
	isPlaced,
	shipCells
} from './battleship/fleet.js';
export type { PlacedShip, Ship, ShipDirection, ShipSpec, Square } from './battleship/fleet.js';
export {
	createEmptyShots,
	hideAfloatShips,
	isGameComplete,
	isSunk,
	isValidShot,
	shipAt,
	updateBoard
} from './battleship/board.js';
export type { BattleshipBoard, Shot } from './battleship/board.js';
export { createRandomBoard } from './battleship/placement.js';
