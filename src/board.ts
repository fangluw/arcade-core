export type Board = number[][];
export type Direction = 'up' | 'down' | 'left' | 'right';
export type Cell = { row: number; col: number };

export const DIRECTIONS: readonly Direction[] = Object.freeze(['up', 'down', 'left', 'right'] as const);

export const WIN_TILE = 2048;

export function createBoard(size = 4): Board {
	if (!Number.isInteger(size) || size < 1) {
		throw new RangeError(`size must be a positive whole number, got ${size}`);
	}
	return Array.from({ length: size }, () => Array<number>(size).fill(0));
}

export function emptyCells(board: Board): Cell[] {
	assertBoard(board);
	return board.flatMap((values, row) =>
		values.flatMap((value, col) => (value === 0 ? [{ row, col }] : []))
	);
}

export function hasWon(board: Board, target = WIN_TILE): boolean {
	assertBoard(board);
	return board.some((values) => values.some((value) => value >= target));
}

export function cloneBoard(board: Board): Board {
	return board.map((values) => [...values]);
}

export function assertBoard(board: unknown): asserts board is Board {
	if (!Array.isArray(board) || board.length === 0) {
		throw new TypeError('board must be a non-empty array of rows');
	}
	const rows: unknown[] = board;
	const first = rows[0];
	const width = Array.isArray(first) ? first.length : 0;
	for (const values of rows) {
		if (!Array.isArray(values) || values.length !== width || width === 0) {
			throw new TypeError('every row of the board must be a non-empty array of the same length');
		}
		const squares: unknown[] = values;
		for (const value of squares) {
			if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
				throw new TypeError(`board squares must hold 0 or a positive whole number, got ${value}`);
			}
		}
	}
}

export function assertDirection(direction: unknown): asserts direction is Direction {
	if (!DIRECTIONS.some((d) => d === direction)) {
		throw new TypeError(
			`direction must be one of ${DIRECTIONS.map((d) => `"${d}"`).join(', ')}, got ${JSON.stringify(direction)}`
		);
	}
}
