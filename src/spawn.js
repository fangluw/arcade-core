import { assertBoard, cloneBoard, createBoard, emptyCells } from './board.js';
import { assertRng, draw } from './random.js';

export const FOUR_CHANCE = 0.1;

export function spawn(board, rng = Math.random) {
	assertBoard(board);
	assertRng(rng);

	const next = cloneBoard(board);
	const empty = emptyCells(board);
	if (empty.length === 0) return next;

	const { row, col } = empty[Math.floor(draw(rng) * empty.length)];
	next[row][col] = draw(rng) < FOUR_CHANCE ? 4 : 2;
	return next;
}

export function newGame(rng = Math.random, size = 4) {
	return spawn(spawn(createBoard(size), rng), rng);
}
