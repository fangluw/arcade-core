import { BATTLESHIP_SIZE, SHIP_DIRECTIONS, isPlaced, shipCells } from './fleet.js';

export function createEmptyShots() {
	return Array.from({ length: BATTLESHIP_SIZE }, () => Array(BATTLESHIP_SIZE).fill(null));
}

export function isValidShot(board, x, y) {
	assertBattleshipBoard(board);
	return onBoard(x, y) && board.shots[y][x] === null;
}

export function updateBoard(board, x, y) {
	if (!isValidShot(board, x, y)) {
		throw new RangeError(
			`can't fire at (${x}, ${y}): the square is off the board or has already been fired at`
		);
	}
	const shots = board.shots.map((row) => [...row]);
	shots[y][x] = shipAt(board, x, y) ? 'hit' : 'miss';
	return { ...board, ships: board.ships.map((ship) => ({ ...ship })), shots };
}

export function shipAt(board, x, y) {
	assertBattleshipBoard(board);
	return (
		board.ships.find((ship) => shipCells(ship).some((cell) => cell.x === x && cell.y === y)) ??
		null
	);
}

export function isSunk(board, ship) {
	return isPlaced(ship) && shipCells(ship).every(({ x, y }) => board.shots[y][x] === 'hit');
}

export function isGameComplete(board) {
	assertBattleshipBoard(board);
	return board.ships.every((ship) => isSunk(board, ship));
}

export function hideAfloatShips(board) {
	assertBattleshipBoard(board);
	return {
		ships: board.ships.map((ship) =>
			isSunk(board, ship) ? { ...ship } : { name: ship.name, length: ship.length }
		),
		shots: board.shots.map((row) => [...row])
	};
}

export function assertBattleshipBoard(board) {
	if (!board || typeof board !== 'object') {
		throw new TypeError('board must be an object with ships and shots');
	}
	const { ships, shots } = board;

	if (
		!Array.isArray(shots) ||
		shots.length !== BATTLESHIP_SIZE ||
		!shots.every(
			(row) =>
				Array.isArray(row) &&
				row.length === BATTLESHIP_SIZE &&
				row.every((shot) => shot === null || shot === 'hit' || shot === 'miss')
		)
	) {
		throw new TypeError(
			`board.shots must be ${BATTLESHIP_SIZE} rows of ${BATTLESHIP_SIZE} squares, each null, "hit" or "miss"`
		);
	}

	if (!Array.isArray(ships)) {
		throw new TypeError('board.ships must be an array');
	}
	for (const ship of ships) {
		assertShip(ship);
	}
}

function assertShip(ship) {
	if (!ship || typeof ship !== 'object') {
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

	const placed = ship;
	if (!isPlaced(placed)) {
		throw new TypeError(
			`ship "${name}" needs whole-number x and y and a direction of ${SHIP_DIRECTIONS.join(' or ')}`
		);
	}
	if (!shipCells(placed).every((cell) => onBoard(cell.x, cell.y))) {
		throw new RangeError(`ship "${name}" runs off the board`);
	}
}

function onBoard(x, y) {
	return (
		Number.isInteger(x) &&
		Number.isInteger(y) &&
		x >= 0 &&
		y >= 0 &&
		x < BATTLESHIP_SIZE &&
		y < BATTLESHIP_SIZE
	);
}
