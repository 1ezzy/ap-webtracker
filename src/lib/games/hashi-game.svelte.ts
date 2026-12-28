import type { Connection } from '$lib/clients/connection.svelte';
import { GenericGame } from '$lib/games/game.svelte';
import type { GameDifficulty } from '$lib/types/difficulty.type';
import { type GeneratedPuzzle } from 'bridges-generator';

export class HashiGame extends GenericGame {
	hashi = $state<GeneratedPuzzle>();

	constructor(activeConnection: Connection, hintRewardSelectionModal: HTMLDialogElement | null) {
		const difficulties: GameDifficulty[] = [
			{ label: '7x7', value: 'seven', description: '5 Webtracker Hint Points' },
			{
				label: '10x10',
				value: 'ten',
				description: '10 Webtracker Hint Points'
			},
			{
				label: '15x15',
				value: 'fifteen',
				description: '20 Webtracker Hint Points'
			}
		];
		const selectedDifficulty: GameDifficulty = difficulties[0];

		super(activeConnection, 'Hashi', difficulties, selectedDifficulty, hintRewardSelectionModal);
	}
}
