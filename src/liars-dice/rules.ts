export type Face = 1 | 2 | 3 | 4 | 5 | 6;
export type Player = { id: string; name: string };
export type Seat = Player & { dice: Face[] };
export type BidLike = { quantity: number; face: Face };
export type Bid = BidLike & { seat: number };
export type Reveal = { bid: Bid; challenger: number; count: number; loser: number; hands: Face[][] };

export const FACES: readonly Face[] = [1, 2, 3, 4, 5, 6];
export const WILD: Face = 1;
export const BID_FACES: readonly Face[] = [2, 3, 4, 5, 6];
export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 6;
export const STARTING_DICE = 5;
export const GRACE_SECONDS = 30;

export type Game =
	| { id: string; status: 'waiting'; seats: Seat[] }
	| { id: string; status: 'playing'; seats: Seat[]; turn: number; bid: Bid | null; reveal: Reveal | null }
	| { id: string; status: 'finished'; seats: Seat[]; winner: number; reveal: Reveal | null };

export type Result =
	| { ok: true; game: Game }
	| { ok: false; reason: 'forbidden' | 'conflict'; error: string };

export type GameView = {
	id: string;
	status: Game['status'];
	seats: { name: string; diceCount: number; out: boolean; isTurn: boolean; connected: boolean }[];
	you: number | null;
	yourDice: Face[];
	yourTurn: boolean;
	canStart: boolean;
	bid: { quantity: number; face: Face; by: string } | null;
	totalDice: number;
	reveal: { text: string; face: Face; hands: { name: string; dice: Face[] }[] } | null;
	message: string;
};

const forbidden = (error: string): Result => ({ ok: false, reason: 'forbidden', error });
const conflict = (error: string): Result => ({ ok: false, reason: 'conflict', error });

export function newGame(id: string, host: Player): Game {
	return { id, status: 'waiting', seats: [{ ...host, dice: [] }] };
}

export function joinGame(game: Game, player: Player): Result {
	if (game.status !== 'waiting') return conflict('This game has already started.');
	if (seatOf(game, player.id) !== null) return conflict("You're already in this room.");
	if (game.seats.some((s) => sameName(s.name, player.name))) {
		return conflict(`Someone in this room is already called ${player.name.trim()}. Pick another name.`);
	}
	if (game.seats.length >= MAX_PLAYERS) return conflict(`This room is full (${MAX_PLAYERS} players).`);
	return { ok: true, game: { ...game, seats: [...game.seats, { ...player, dice: [] }] } };
}

export function startGame(
	game: Game,
	playerId: string,
	online: readonly string[],
	random: () => number = Math.random
): Result {
	if (game.status !== 'waiting') return conflict('This game has already started.');
	if (seatOf(game, playerId) === null) return forbidden("You're not in this room.");
	const present = game.seats.filter((s) => online.includes(s.id));
	if (present.length < MIN_PLAYERS) {
		return conflict(`You need at least ${MIN_PLAYERS} connected players to start.`);
	}
	const seats = present.map((seat) => ({ ...seat, dice: rollDice(STARTING_DICE, random) }));
	return { ok: true, game: { id: game.id, status: 'playing', seats, turn: 0, bid: null, reveal: null } };
}

export function placeBid(game: Game, playerId: string, quantity: number, face: Face): Result {
	const seat = seatOf(game, playerId);
	if (seat === null) return forbidden("You're not a player in this game.");
	if (game.status !== 'playing') return conflict('This game is not in progress.');
	if (seat !== game.turn) return conflict("It's not your turn.");
	if (face === WILD) return conflict('Ones are wild, so bid on a face from 2 to 6.');

	const total = totalDice(game.seats);
	if (quantity < 1 || quantity > total) return conflict(`Bid between 1 and ${total} dice.`);
	if (game.bid && !isHigherBid({ quantity, face }, game.bid)) {
		return conflict(`Your bid must beat ${describeBid(game.bid)}.`);
	}
	return { ok: true, game: { ...game, bid: { quantity, face, seat }, turn: nextSeat(game.seats, seat) } };
}

export function callLiar(game: Game, playerId: string, random: () => number = Math.random): Result {
	const seat = seatOf(game, playerId);
	if (seat === null) return forbidden("You're not a player in this game.");
	if (game.status !== 'playing') return conflict('This game is not in progress.');
	if (seat !== game.turn) return conflict("It's not your turn.");
	if (!game.bid) return conflict('There is no bid to challenge yet.');

	const bid = game.bid;
	const { count, bidHolds } = resolveChallenge(bid, game.seats.map((s) => s.dice));
	const loser = bidHolds ? seat : bid.seat;
	const reveal: Reveal = { bid, challenger: seat, count, loser, hands: game.seats.map((s) => s.dice) };

	const seats = game.seats.map((s, i) => (i === loser ? { ...s, dice: s.dice.slice(1) } : s));
	const alive = aliveSeats(seats);
	if (alive.length === 1) {
		return { ok: true, game: { id: game.id, status: 'finished', seats, winner: alive[0], reveal } };
	}

	const rerolled = seats.map((s) => ({ ...s, dice: rollDice(s.dice.length, random) }));
	const turn = rerolled[loser].dice.length > 0 ? loser : nextSeat(rerolled, loser);
	return { ok: true, game: { ...game, seats: rerolled, turn, bid: null, reveal } };
}

export function forfeit(game: Game, playerId: string): Result {
	const seat = seatOf(game, playerId);
	if (seat === null) return forbidden("You're not a player in this game.");
	if (game.status !== 'playing') return conflict('This game is not in progress.');

	const seats = game.seats.map((s, i) => (i === seat ? { ...s, dice: [] } : s));
	const alive = aliveSeats(seats);
	if (alive.length === 1) {
		return { ok: true, game: { id: game.id, status: 'finished', seats, winner: alive[0], reveal: game.reveal } };
	}
	const turn = seat === game.turn ? nextSeat(seats, seat) : game.turn;
	return { ok: true, game: { ...game, seats, turn, bid: null } };
}

export function rollDice(count: number, random: () => number = Math.random): Face[] {
	return Array.from({ length: count }, () => (Math.floor(random() * 6) + 1) as Face);
}

export function isHigherBid(bid: BidLike, previousBid: BidLike | null): boolean {
	if (previousBid === null) return true;
	return (
		bid.quantity > previousBid.quantity ||
		(bid.quantity === previousBid.quantity && bid.face > previousBid.face)
	);
}

export function smallestRaise(bid: BidLike | null): BidLike {
	if (bid === null) return { quantity: 1, face: BID_FACES[0] };
	const face = BID_FACES.find((f) => f > bid.face);
	return face ? { quantity: bid.quantity, face } : { quantity: bid.quantity + 1, face: BID_FACES[0] };
}

export function countMatching(allDice: ReadonlyArray<Face | readonly Face[]>, face: Face): number {
	return allDice.flat().filter((die) => countsAs(die, face)).length;
}

export function countsAs(die: Face, face: Face): boolean {
	return die === face || die === WILD;
}

export function resolveChallenge(
	bid: BidLike,
	allDice: ReadonlyArray<Face | readonly Face[]>
): { count: number; bidHolds: boolean } {
	const count = countMatching(allDice, bid.face);
	return { count, bidHolds: count >= bid.quantity };
}

export function isFace(value: unknown): value is Face {
	return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 6;
}

export function parseBid(body: unknown): BidLike | null {
	if (typeof body !== 'object' || body === null || !('quantity' in body) || !('face' in body)) return null;
	const { quantity, face } = body;
	if (typeof quantity !== 'number' || !Number.isInteger(quantity) || !isFace(face)) return null;
	return { quantity, face };
}

export function describeBid(bid: BidLike): string {
	return `${bid.quantity} × ${bid.face}`;
}

export function viewFor(game: Game, playerId: string | null, online: readonly string[] = []): GameView {
	const you = seatOf(game, playerId);
	const turn = game.status === 'playing' ? game.turn : null;
	const bid = game.status === 'playing' ? game.bid : null;
	const reveal = game.status === 'waiting' ? null : game.reveal;
	const connected = game.seats.filter((s) => online.includes(s.id)).length;

	return {
		id: game.id,
		status: game.status,
		seats: game.seats.map((s, i) => ({
			name: s.name,
			diceCount: s.dice.length,
			out: game.status !== 'waiting' && s.dice.length === 0,
			isTurn: i === turn,
			connected: online.includes(s.id)
		})),
		you,
		yourDice: you === null ? [] : game.seats[you].dice,
		yourTurn: turn !== null && turn === you,
		canStart: game.status === 'waiting' && you !== null && connected >= MIN_PLAYERS,
		bid: bid && { quantity: bid.quantity, face: bid.face, by: game.seats[bid.seat].name },
		totalDice: totalDice(game.seats),
		reveal: reveal && {
			text: describeReveal(game.seats, reveal),
			face: reveal.bid.face,
			hands: game.seats.map((s, i) => ({ name: s.name, dice: reveal.hands[i] }))
		},
		message: statusMessage(game, you, online, connected)
	};
}

function statusMessage(game: Game, you: number | null, online: readonly string[], connected: number): string {
	switch (game.status) {
		case 'waiting':
			return connected < MIN_PLAYERS
				? `Waiting for players: ${connected} connected, at least ${MIN_PLAYERS} needed.`
				: 'Everyone ready? Any player can start the game.';
		case 'playing': {
			const current = game.seats[game.turn];
			if (you !== null && game.seats[you].dice.length === 0) return "You're out of dice. Watching the rest.";
			if (!online.includes(current.id)) {
				return `Waiting for ${current.name} to reconnect. If they're not back within ${GRACE_SECONDS} seconds, they're out.`;
			}
			if (game.turn === you) {
				return game.bid ? 'Your turn: raise the bid or call liar.' : 'Your turn: make the first bid.';
			}
			return `${current.name}'s turn.`;
		}
		case 'finished':
			return game.winner === you ? 'You won!' : `${game.seats[game.winner].name} won.`;
		default: {
			const unreachable: never = game;
			return unreachable;
		}
	}
}

function describeReveal(seats: Seat[], r: Reveal): string {
	const name = (seat: number) => seats[seat].name;
	return (
		`${name(r.challenger)} called liar on ${name(r.bid.seat)}'s bid of ${describeBid(r.bid)}. ` +
		`There were ${r.count} (ones are wild), so ${name(r.loser)} lost a die.`
	);
}

export function sameName(a: string, b: string): boolean {
	return a.trim().toLowerCase() === b.trim().toLowerCase();
}

function seatOf(game: Game, playerId: string | null): number | null {
	const seat = game.seats.findIndex((s) => s.id === playerId);
	return seat === -1 ? null : seat;
}

function aliveSeats(seats: Seat[]): number[] {
	return seats.flatMap((s, i) => (s.dice.length > 0 ? [i] : []));
}

function nextSeat(seats: Seat[], from: number): number {
	for (let step = 1; step <= seats.length; step += 1) {
		const seat = (from + step) % seats.length;
		if (seats[seat].dice.length > 0) return seat;
	}
	return from;
}

function totalDice(seats: Seat[]): number {
	return seats.reduce((sum, s) => sum + s.dice.length, 0);
}
