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

	size = $derived.by<number>(() => {
		if (!this.selectedDifficulty) {
			return 0;
		}

		if (this.selectedDifficulty.value === 'seven') {
			return 7;
		} else if (this.selectedDifficulty.value === 'ten') {
			return 10;
		} else if (this.selectedDifficulty.value === 'fifteen') {
			return 15;
		} else {
			return 0;
		}
	});
	numIslands = $derived.by<number>(() => {
		if (!this.selectedDifficulty) {
			return 0;
		}

		let min: number;
		let max: number;
		if (this.selectedDifficulty.value === 'seven') {
			min = 10;
			max = 14;
		} else if (this.selectedDifficulty.value === 'ten') {
			min = 18;
			max = 26;
		} else if (this.selectedDifficulty.value === 'fifteen') {
			min = 38;
			max = 52;
		} else {
			min = 0;
			max = 0;
		}

		return min + Math.floor(Math.random() * (max - min + 1));
	});
	doubleBridgePercent = $state<number>(0.25);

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

		this.hashi = generate(this.size, this.size, this.numIslands, this.doubleBridgePercent);
		this.isActive = true;
	}

	public forefitGame(): void {
		super.forefitGame();

		this.clearGameState();
	}

	public clearGameState(): void {
		super.clearGameState();

		this.isActive = false;
		this.hashi = undefined;
	}
}
