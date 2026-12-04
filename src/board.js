export const DIRECTIONS = Object.freeze(['up', 'down', 'left', 'right']);

export const WIN_TILE = 2048;

export function createBoard(size = 4) {
	if (!Number.isInteger(size) || size < 1) {
		throw new RangeError(`size must be a positive whole number, got ${size}`);
	}
	return Array.from({ length: size }, () => Array(size).fill(0));
}

export function emptyCells(board) {
	assertBoard(board);
	return board.flatMap((values, row) =>
		values.flatMap((value, col) => (value === 0 ? [{ row, col }] : []))
	);
}

export function hasWon(board, target = WIN_TILE) {
	assertBoard(board);
	return board.some((values) => values.some((value) => value >= target));
}

export function cloneBoard(board) {
	return board.map((values) => [...values]);
}

export function assertBoard(board) {
	if (!Array.isArray(board) || board.length === 0) {
		throw new TypeError('board must be a non-empty array of rows');
	}
	const width = Array.isArray(board[0]) ? board[0].length : 0;
	for (const values of board) {
		if (!Array.isArray(values) || values.length !== width || width === 0) {
			throw new TypeError('every row of the board must be a non-empty array of the same length');
		}
		for (const value of values) {
			if (!Number.isInteger(value) || value < 0) {
				throw new TypeError(`board squares must hold 0 or a positive whole number, got ${value}`);
			}
		}
	}
}

export function assertDirection(direction) {
	if (!DIRECTIONS.some((d) => d === direction)) {
		throw new TypeError(
			`direction must be one of ${DIRECTIONS.map((d) => `"${d}"`).join(', ')}, got ${JSON.stringify(direction)}`
		);
	}
}
