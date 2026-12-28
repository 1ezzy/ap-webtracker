import type { Connection } from '$lib/clients/connection.svelte';
import { GenericGame } from '$lib/games/game.svelte';
import type { GameDifficulty } from '$lib/types/difficulty.type';
import { generate, type GeneratedPuzzle } from 'bridges-generator';

export class HashiGame extends GenericGame {
	hashi = $state<GeneratedPuzzle>();
	puzzle = $derived.by<number[][]>(() => {
		if (!this.hashi) {
			return [];
		}
		return this.hashi.puzzle;
	});
	solution = $derived.by<string[][]>(() => {
		if (!this.hashi) {
			return [];
		}
		return this.hashi.solution;
	});

	isActive = $derived<boolean>(false);

	rows = $state<number>(0);
	cols = $state<number>(0);
	numIslands = $state<number>(0);
	doubleBridgePercent = $state<number>(0);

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

	public generateGame(): void {
		super.generateGame();

		this.hashi = generate(this.rows, this.cols, this.numIslands, this.doubleBridgePercent);
		this.isActive = true;
	}
}
