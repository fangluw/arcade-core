import { assertBoard, cloneBoard, createBoard, emptyCells, type Board } from './board.js';
import { assertRng, draw, type Rng } from './random.js';

export const FOUR_CHANCE = 0.1;

export function spawn(board: Board, rng: Rng = Math.random): Board {
	assertBoard(board);
	assertRng(rng);

	const next = cloneBoard(board);
	const empty = emptyCells(board);
	if (empty.length === 0) return next;

	const { row, col } = empty[Math.floor(draw(rng) * empty.length)];
	next[row][col] = draw(rng) < FOUR_CHANCE ? 4 : 2;
	return next;
}

export function newGame(rng: Rng = Math.random, size = 4): Board {
	return spawn(spawn(createBoard(size), rng), rng);
}
