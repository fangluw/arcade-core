import { BATTLESHIP_SIZE, SHIP_DIRECTIONS, isPlaced, shipCells, type Ship } from './fleet.js';

export type Shot = 'hit' | 'miss' | null;
export type BattleshipBoard = { ships: Ship[]; shots: Shot[][] };

export function createEmptyShots(): Shot[][] {
	return Array.from({ length: BATTLESHIP_SIZE }, () => Array<Shot>(BATTLESHIP_SIZE).fill(null));
}

export function isValidShot(board: BattleshipBoard, x: number, y: number): boolean {
	assertBattleshipBoard(board);
	return onBoard(x, y) && board.shots[y][x] === null;
}

export function updateBoard(board: BattleshipBoard, x: number, y: number): BattleshipBoard {
	if (!isValidShot(board, x, y)) {
		throw new RangeError(
			`can't fire at (${x}, ${y}): the square is off the board or has already been fired at`
		);
	}
	const shots = board.shots.map((row) => [...row]);
	shots[y][x] = shipAt(board, x, y) ? 'hit' : 'miss';
	return { ...board, ships: board.ships.map((ship) => ({ ...ship })), shots };
}

export function shipAt(board: BattleshipBoard, x: number, y: number): Ship | null {
	assertBattleshipBoard(board);
	return (
		board.ships.find((ship) => shipCells(ship).some((cell) => cell.x === x && cell.y === y)) ??
		null
	);
}

export function isSunk(board: BattleshipBoard, ship: Ship): boolean {
	return isPlaced(ship) && shipCells(ship).every(({ x, y }) => board.shots[y][x] === 'hit');
}

export function isGameComplete(board: BattleshipBoard): boolean {
	assertBattleshipBoard(board);
	return board.ships.every((ship) => isSunk(board, ship));
}

export function hideAfloatShips(board: BattleshipBoard): BattleshipBoard {
	assertBattleshipBoard(board);
	return {
		ships: board.ships.map((ship) =>
			isSunk(board, ship) ? { ...ship } : { name: ship.name, length: ship.length }
		),
		shots: board.shots.map((row) => [...row])
	};
}

export function assertBattleshipBoard(board: unknown): asserts board is BattleshipBoard {
	if (!isRecord(board)) {
		throw new TypeError('board must be an object with ships and shots');
	}
	const { ships, shots } = board;

	if (
		!Array.isArray(shots) ||
		shots.length !== BATTLESHIP_SIZE ||
		!shots.every(
			(row: unknown) =>
				Array.isArray(row) &&
				row.length === BATTLESHIP_SIZE &&
				row.every((shot: unknown) => shot === null || shot === 'hit' || shot === 'miss')
		)
	) {
		throw new TypeError(
			`board.shots must be ${BATTLESHIP_SIZE} rows of ${BATTLESHIP_SIZE} squares, each null, "hit" or "miss"`
		);
	}

	if (!Array.isArray(ships)) {
		throw new TypeError('board.ships must be an array');
	}
	for (const ship of ships as unknown[]) {
		assertShip(ship);
	}
}

function assertShip(ship: unknown): asserts ship is Ship {
	if (!isRecord(ship)) {
		throw new TypeError('every ship must be an object');
	}
	const { name, length, x, y, direction } = ship;
	if (typeof name !== 'string' || name === '') {
		throw new TypeError('every ship needs a name');
	}
	if (typeof length !== 'number' || !Number.isInteger(length) || length < 1 || length > BATTLESHIP_SIZE) {
		throw new TypeError(`ship "${name}" has an invalid length: ${length}`);
	}
	if (x === undefined && y === undefined && direction === undefined) return;

	const placed =
		typeof x === 'number' &&
		typeof y === 'number' &&
		SHIP_DIRECTIONS.some((d) => d === direction) &&
		Number.isInteger(x) &&
		Number.isInteger(y);
	if (!placed) {
		throw new TypeError(
			`ship "${name}" needs whole-number x and y and a direction of ${SHIP_DIRECTIONS.join(' or ')}`
		);
	}
	const cells = shipCells({ name, length, x, y, direction: direction === 'vertical' ? 'vertical' : 'horizontal' });
	if (!cells.every((cell) => onBoard(cell.x, cell.y))) {
		throw new RangeError(`ship "${name}" runs off the board`);
	}
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null;
}

function onBoard(x: number, y: number): boolean {
	return (
		Number.isInteger(x) &&
		Number.isInteger(y) &&
		x >= 0 &&
		y >= 0 &&
		x < BATTLESHIP_SIZE &&
		y < BATTLESHIP_SIZE
	);
}
