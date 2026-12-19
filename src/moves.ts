import { DIRECTIONS, assertBoard, assertDirection, type Board, type Cell, type Direction } from './board.js';
import { slideLine } from './merge.js';

export type TileMove = { from: Cell; to: Cell; merged: boolean };
export type TileMerge = Cell & { value: number };
export type SlideResult = { board: Board; points: number; moves: TileMove[]; merges: TileMerge[] };

export function slide(board: Board, direction: Direction): SlideResult {
	assertBoard(board);
	assertDirection(direction);

	const next = board.map((values) => values.map(() => 0));
	const moves: TileMove[] = [];
	const merges: TileMerge[] = [];
	let points = 0;

	for (const line of linesToward(board.length, board[0].length, direction)) {
		const result = slideLine(line.map(({ row, col }) => board[row][col]));

		result.values.forEach((value, i) => {
			next[line[i].row][line[i].col] = value;
		});
		for (const { from, to, merged } of result.moves) {
			moves.push({ from: { ...line[from] }, to: { ...line[to] }, merged });
		}
		for (const i of result.mergedAt) {
			merges.push({ ...line[i], value: result.values[i] });
		}
		points += result.points;
	}

	return { board: next, points, moves, merges };
}

export function move(board: Board, direction: Direction): Board {
	return slide(board, direction).board;
}

export function score(board: Board, direction: Direction): number {
	return slide(board, direction).points;
}

export function canMove(board: Board, direction: Direction): boolean {
	return slide(board, direction).moves.some(
		({ from, to }) => from.row !== to.row || from.col !== to.col
	);
}

export function hasMoves(board: Board): boolean {
	return DIRECTIONS.some((direction) => canMove(board, direction));
}

function linesToward(rows: number, cols: number, direction: Direction): Cell[][] {
	const horizontal = direction === 'left' || direction === 'right';
	const lineCount = horizontal ? rows : cols;
	const lineLength = horizontal ? cols : rows;

	return Array.from({ length: lineCount }, (_, line) =>
		Array.from({ length: lineLength }, (_, i) => {
			switch (direction) {
				case 'left':
					return { row: line, col: i };
				case 'right':
					return { row: line, col: cols - 1 - i };
				case 'up':
					return { row: i, col: line };
				default:
					return { row: rows - 1 - i, col: line };
			}
		})
	);
}
