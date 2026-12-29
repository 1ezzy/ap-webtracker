import { clientStatuses } from 'archipelago.js';
import { aLinkToThePast, hollowKnight, stardewValley, superMario64, type MockGame } from './games';

export type MockPlayer = {
	// slot names can be at most 16 characters
	name: string;
	alias?: string;
	game: MockGame;
	status: (typeof clientStatuses)[keyof typeof clientStatuses];
	// share of this player's locations that are already checked, from 0 to 1
	progress: number;
};

export type MockRoom = {
	// everything random is derived from this, so the same room always produces the same multiworld
	seed: number;
	// leave undefined for a room that doesn't need a password
	password?: string;
	// slot numbers follow array order, starting at 1
	players: MockPlayer[];
	// number of hints that already exist across the whole room
	hintCount: number;
	// cost of a hint, as a percentage of the player's location count
	hintCostPercentage: number;
	// hint points earned per checked location
	locationCheckPoints: number;
};

export const defaultRoom: MockRoom = {
	seed: 1337,
	players: [
		{ name: 'Tarrin', game: aLinkToThePast, status: clientStatuses.connected, progress: 0.4 },
		{ name: 'GrubDad', game: hollowKnight, status: clientStatuses.connected, progress: 0.25 },
		{
			name: 'PierreHater',
			alias: 'PierreHater (afk)',
			game: stardewValley,
			status: clientStatuses.playing,
			progress: 0.6
		},
		// finished their goal
		{ name: 'Wahoo', game: superMario64, status: clientStatuses.goal, progress: 1 },
		// same game as another player, and as long as a slot name can be
		{
			name: 'SixteenCharsLong',
			game: hollowKnight,
			status: clientStatuses.connected,
			progress: 0.1
		},
		// hasn't started
		{ name: 'NoShow', game: stardewValley, status: clientStatuses.disconnected, progress: 0 }
	],
	hintCount: 36,
	hintCostPercentage: 10,
	locationCheckPoints: 1
};
