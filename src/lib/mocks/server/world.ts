import { API, itemClassifications } from 'archipelago.js';
import type { MockGame } from '../fixtures/games';
import type { MockPlayer, MockRoom } from '../fixtures/room';

// an item sitting at a location in someone's world
export type Placement = {
	location: number;
	finder: number;
	item: number;
	receiver: number;
	flags: number;
};

export type Slot = {
	number: number;
	player: MockPlayer;
	status: number;
	placements: Map<number, Placement>;
	checked: Set<number>;
	hintsUsed: number;
};

export type World = {
	packages: Record<string, API.GamePackage>;
	slots: Slot[];
	hints: API.NetworkHint[];
	random: () => number;
};

// small seedable random number generator (mulberry32), since Math.random can't be seeded
const createRandom = (seed: number) => () => {
	seed = (seed + 0x6d2b79f5) | 0;
	let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const shuffle = <T>(values: T[], random: () => number): T[] => {
	const shuffled = [...values];
	for (let i = shuffled.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
	}
	return shuffled;
};

const createPackage = (game: MockGame, baseId: number): API.GamePackage => {
	const itemNames = [...game.items.map((item) => item.name), game.filler];
	return {
		checksum: `mock-${baseId}`,
		item_name_to_id: Object.fromEntries(itemNames.map((name, i) => [name, baseId + i])),
		location_name_to_id: Object.fromEntries(
			game.locations.map((name, i) => [name, baseId + 500 + i])
		)
	};
};

// one item for every location in the player's game, padded with filler
const createItemPool = (game: MockGame) => {
	const pool = game.items.flatMap(({ name, flags = itemClassifications.none, count = 1 }) =>
		Array.from({ length: count }, () => ({ name, flags }))
	);
	if (pool.length > game.locations.length) {
		throw new Error(`Mock game "${game.name}" has more items than locations.`);
	}
	while (pool.length < game.locations.length) {
		pool.push({ name: game.filler, flags: itemClassifications.none });
	}
	return pool;
};

export const createHint = (placement: Placement, found: boolean): API.NetworkHint => {
	let status: API.NetworkHint['status'] = API.hintStatuses.unspecified;
	if (found) {
		status = API.hintStatuses.found;
	} else if (placement.flags & itemClassifications.progression) {
		status = API.hintStatuses.priority;
	} else if (placement.flags & itemClassifications.trap) {
		status = API.hintStatuses.avoid;
	}

	return {
		receiving_player: placement.receiver,
		finding_player: placement.finder,
		location: placement.location,
		item: placement.item,
		item_flags: placement.flags,
		entrance: '',
		found,
		status
	};
};

// turns the room fixture into a playable multiworld: assigns IDs, shuffles everyone's items across
// everyone's locations, then marks the starting checks and hints
export const createWorld = (room: MockRoom): World => {
	const random = createRandom(room.seed);

	const games = [...new Set(room.players.map((player) => player.game))];
	const packages = Object.fromEntries(
		games.map((game, i) => [game.name, createPackage(game, (i + 1) * 1000)])
	);

	const pool = shuffle(
		room.players.flatMap(({ game }, i) =>
			createItemPool(game).map(({ name, flags }) => ({
				item: packages[game.name].item_name_to_id[name],
				receiver: i + 1,
				flags
			}))
		),
		random
	);

	const slots = room.players.map((player, i): Slot => {
		const number = i + 1;
		const locations = Object.values(packages[player.game.name].location_name_to_id);
		const placements = pool
			.splice(0, locations.length)
			.map((item, j): Placement => ({ ...item, location: locations[j], finder: number }));

		return {
			number,
			player,
			status: player.status,
			placements: new Map(placements.map((placement) => [placement.location, placement])),
			checked: new Set(
				shuffle(locations, random).slice(0, Math.floor(locations.length * player.progress))
			),
			hintsUsed: 0
		};
	});

	const hints = shuffle(
		slots.flatMap((slot) => [...slot.placements.values()]),
		random
	)
		.slice(0, room.hintCount)
		.map((placement) =>
			createHint(placement, slots[placement.finder - 1].checked.has(placement.location))
		);

	return { packages, slots, hints, random };
};
