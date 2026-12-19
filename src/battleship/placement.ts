import { assertRng, draw, type Rng } from '../random.js';
import { createEmptyShots, type BattleshipBoard } from './board.js';
import { BATTLESHIP_SIZE, FLEET, SHIP_DIRECTIONS, shipCells, type PlacedShip } from './fleet.js';

export function createRandomBoard(random: Rng = Math.random): BattleshipBoard {
	assertRng(random);

	const taken = Array.from({ length: BATTLESHIP_SIZE }, () => Array<boolean>(BATTLESHIP_SIZE).fill(false));

	const ships = FLEET.map(({ name, length }) => {
		const options = openPlacements(name, length, taken);
		const ship = options[Math.floor(draw(random) * options.length)];
		for (const { x, y } of shipCells(ship)) taken[y][x] = true;
		return ship;
	});

	return { ships, shots: createEmptyShots() };
}

function openPlacements(name: string, length: number, taken: boolean[][]): PlacedShip[] {
	const options: PlacedShip[] = [];
	for (const direction of SHIP_DIRECTIONS) {
		const maxX = direction === 'horizontal' ? BATTLESHIP_SIZE - length : BATTLESHIP_SIZE - 1;
		const maxY = direction === 'vertical' ? BATTLESHIP_SIZE - length : BATTLESHIP_SIZE - 1;
		for (let y = 0; y <= maxY; y += 1) {
			for (let x = 0; x <= maxX; x += 1) {
				const ship: PlacedShip = { name, length, x, y, direction };
				if (shipCells(ship).every((cell) => !taken[cell.y][cell.x])) options.push(ship);
			}
		}
	}
	return options;
}
