export type Rng = () => number;

export function createRng(seed: number): Rng {
	if (typeof seed !== 'number' || !Number.isFinite(seed)) {
		throw new TypeError(`seed must be a finite number, got ${seed}`);
	}
	let state = seed >>> 0;

	return function random() {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

export function draw(rng: Rng): number {
	const value = rng();
	if (typeof value !== 'number' || !(value >= 0 && value < 1)) {
		throw new RangeError(`rng must return a number from 0 up to (not including) 1, got ${value}`);
	}
	return value;
}

export function assertRng(rng: unknown): asserts rng is Rng {
	if (typeof rng !== 'function') {
		throw new TypeError('rng must be a function that returns a number from 0 up to 1');
	}
}
