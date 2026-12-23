import { GenericGame } from '$lib/components/games/game.svelte';
import { Connection } from '$lib/clients/connection.svelte';
import type { GameDifficulty } from '$lib/types/difficulty.type';

export class MinesweeperGame extends GenericGame {
	constructor(activeConnection: Connection, hintRewardSelectionModal: HTMLDialogElement | null) {
		const difficulties: GameDifficulty[] = [
			{ label: 'Beginner', value: 'beginner', description: 'One random hint' },
			{
				label: 'Intermediate',
				value: 'intermediate',
				description: 'Choose from two hints, item names visible'
			},
			{
				label: 'Expert',
				value: 'expert',
				description: 'Choose from three hints, item names and types visible'
			}
		];
		const selectedDifficulty: GameDifficulty = difficulties[0];

		super(
			activeConnection,
			'Minesweeper',
			difficulties,
			selectedDifficulty,
			hintRewardSelectionModal
		);
	}

	// override methods for game handling
	public generateGame(): void {
		super.generateGame();

		// logic to create game
	}

	public completeGame(): void {
		super.completeGame();

		// logic to complete game
	}

	public forefitGame(): void {
		super.forefitGame();

		// logic to forefit game
	}

	public determineHintCountFromDifficulty(): number {
		super.determineHintCountFromDifficulty();

		if (!this.selectedDifficulty) {
			return 0;
		}

		let hintsToGenerate = 0;
		if (this.selectedDifficulty.value === 'beginner') {
			hintsToGenerate = 1;
		} else if (this.selectedDifficulty.value === 'intermediate') {
			hintsToGenerate = 2;
		} else if (this.selectedDifficulty.value === 'expert') {
			hintsToGenerate = 3;
		}

		return hintsToGenerate;
	}

	public clearPuzzleState(): void {
		super.clearGameState();

		// clear
	}

	// game-specific logic
}
