import { DIRECTIONS, assertBoard, assertDirection } from './board.js';
import { slideLine } from './merge.js';

export function slide(board, direction) {
	assertBoard(board);
	assertDirection(direction);

	const next = board.map((values) => values.map(() => 0));
	const moves = [];
	const merges = [];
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

export function move(board, direction) {
	return slide(board, direction).board;
}

export function score(board, direction) {
	return slide(board, direction).points;
}

export function canMove(board, direction) {
	return slide(board, direction).moves.some(
		({ from, to }) => from.row !== to.row || from.col !== to.col
	);
}

export function hasMoves(board) {
	return DIRECTIONS.some((direction) => canMove(board, direction));
}

function linesToward(rows, cols, direction) {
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
