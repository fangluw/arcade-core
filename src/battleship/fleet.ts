export type ShipDirection = 'horizontal' | 'vertical';
export type ShipSpec = { name: string; length: number };
export type PlacedShip = ShipSpec & { x: number; y: number; direction: ShipDirection };
export type Ship = ShipSpec & { x?: number; y?: number; direction?: ShipDirection };
export type Square = { x: number; y: number };

export const BATTLESHIP_SIZE = 10;

export const FLEET: readonly ShipSpec[] = Object.freeze([
	Object.freeze({ name: 'carrier', length: 5 }),
	Object.freeze({ name: 'battleship', length: 4 }),
	Object.freeze({ name: 'cruiser', length: 3 }),
	Object.freeze({ name: 'submarine', length: 3 }),
	Object.freeze({ name: 'destroyer', length: 2 })
]);

export const SHIP_DIRECTIONS: readonly ShipDirection[] = Object.freeze(['horizontal', 'vertical'] as const);

export function isPlaced(ship: Ship): ship is PlacedShip {
	return (
		Number.isInteger(ship.x) &&
		Number.isInteger(ship.y) &&
		SHIP_DIRECTIONS.some((direction) => direction === ship.direction)
	);
}

export function shipCells(ship: Ship): Square[] {
	if (!isPlaced(ship)) return [];
	const x = ship.x;
	const y = ship.y;
	const across = ship.direction === 'horizontal';
	return Array.from({ length: ship.length }, (_, i) => ({
		x: across ? x + i : x,
		y: across ? y : y + i
	}));
}

export function coordinateLabel(x: number, y: number): string {
	return `${String.fromCharCode(65 + x)}${y + 1}`;
}
