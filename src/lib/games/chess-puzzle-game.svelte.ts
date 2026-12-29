import type { Connection } from '$lib/clients/connection.svelte';
import { GenericGame } from '$lib/games/game.svelte';
import type { LocalStorageStore } from '$lib/stores/local-storage.svelte';
import type { GameDifficulty } from '$lib/types/difficulty.type';

export class ChessPuzzleGame extends GenericGame {
	size = 8;

	puzzles = $state([]);
	activeBoard = $state<string[][]>([]);
	isActive = $state<boolean>(false);

	puzzleCompleted = $state<boolean>(false);
	puzzleFailed = $state<boolean>(false);
	showGameEndScreen = $state<boolean>(false);

	points = $state<LocalStorageStore<number>>();

	constructor(
		activeConnection: Connection,
		hintRewardSelectionModal: HTMLDialogElement | null,
		hintPoints: LocalStorageStore<number>
	) {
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

		super(
			activeConnection,
			'Chess Puzzles',
			difficulties,
			selectedDifficulty,
			hintRewardSelectionModal
		);
		this.points = hintPoints;
	}

	public redeemHintPoints(): void {
		if (!this.activeConnection) {
			return;
		}

		if (this.points && this.points.value >= 10) {
			this.hintLocationOptionsLocationIds = this.activeConnection.generateRandomUnhintedLocations(
				this.determineHintCount()
			);

			this.hintRewardSelectionModal?.showModal();
		}
	}
}
