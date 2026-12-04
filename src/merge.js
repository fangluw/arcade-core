export function slideLine(values) {
	const result = values.map(() => 0);
	const moves = [];
	const mergedAt = [];
	let points = 0;
	let nextSlot = 0;
	let open = null;

	for (let from = 0; from < values.length; from += 1) {
		const value = values[from];
		if (value === 0) continue;

		if (open && result[open.to] === value) {
			const to = open.to;
			result[to] = value * 2;
			points += value * 2;
			open.merged = true;
			moves.push({ from, to, merged: true });
			mergedAt.push(to);
			open = null;
			continue;
		}

		result[nextSlot] = value;
		open = { from, to: nextSlot, merged: false };
		moves.push(open);
		nextSlot += 1;
	}

	return { values: result, points, moves, mergedAt };
}
