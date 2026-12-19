import { parseBid, type BidLike, type GameView } from './rules.js';

type Empty = Record<string, never>;

export type ClientMessage =
	| { type: 'auth'; payload: { ticket: string; gameId: string } }
	| { type: 'start'; payload: Empty }
	| { type: 'bid'; payload: BidLike }
	| { type: 'liar'; payload: Empty };

export type ErrorCode =
	| 'BAD_MESSAGE'
	| 'NOT_AUTHENTICATED'
	| 'NOT_FOUND'
	| 'CANNOT_JOIN'
	| 'FORBIDDEN'
	| 'CONFLICT';

export type ServerMessage =
	| { type: 'state'; payload: GameView }
	| { type: 'error'; payload: { code: ErrorCode; message: string } };

export const CLOSE_CODES = {
	badTicket: 4001,
	notFound: 4004,
	cannotJoin: 4009
} as const;

export function parseClientMessage(raw: string): ClientMessage | null {
	let data: unknown;
	try {
		data = JSON.parse(raw);
	} catch {
		return null;
	}
	if (!isObject(data) || !isObject(data.payload)) return null;
	const payload = data.payload;

	switch (data.type) {
		case 'auth':
			if (typeof payload.ticket !== 'string' || typeof payload.gameId !== 'string') return null;
			return { type: 'auth', payload: { ticket: payload.ticket, gameId: payload.gameId } };
		case 'start':
			return { type: 'start', payload: {} };
		case 'bid': {
			const bid = parseBid(payload);
			return bid ? { type: 'bid', payload: bid } : null;
		}
		case 'liar':
			return { type: 'liar', payload: {} };
		default:
			return null;
	}
}

function isObject(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}
