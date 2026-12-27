import type { Item } from 'archipelago.js';
import { Connection } from '$lib/clients/connection.svelte';
import type { GameDifficulty } from '$lib/types/difficulty.type';

export class GenericGame {
	// active connection associated with this game
	activeConnection = $state<Connection>();

	// generic game information
	gameName = $state<string>('');

	// game difficulty
	difficulties = $state<GameDifficulty[]>();
	selectedDifficulty = $state<GameDifficulty>();

	// game timer
	gameTimer = $state<number>(0);
	gameTimerInterval = $state<NodeJS.Timeout | undefined>();
	gameTimerFormatted = $derived.by(() => {
		let timeSegments = [0, 0, 0];

		if (this.gameTimer >= 3600) {
			timeSegments[0] = Math.floor(this.gameTimer / 60);
			timeSegments = [...timeSegments];
		}
		if (this.gameTimer >= 60) {
			timeSegments[1] = Math.floor(this.gameTimer / 60) % 60;
			timeSegments = [...timeSegments];
		}
		timeSegments[2] = this.gameTimer % 60;
		timeSegments = [...timeSegments];

		return timeSegments;
	});

	// hint options and hint to select
	hintLocationOptionsLocationIds = $state<number[]>([]);
	hintRewardOptions = $derived.by<(Item | undefined)[] | undefined>(() => {
		if (!this.activeConnection || this.activeConnection === undefined) {
			return undefined;
		}

		return this.hintLocationOptionsLocationIds.map((locationId) => {
			return this.activeConnection?.remainingItems.filter((item) => {
				return item.locationId === locationId;
			})[0];
		});
	});
	hintRewardSelectionIndex = $state<number>(-1);
	hintRewardSelectionModal = $state<HTMLDialogElement | null>();

	constructor(
		activeConnection: Connection,
		gameName: string,
		difficulties: GameDifficulty[],
		selectedDifficulty: GameDifficulty,
		hintRewardSelectionModal: HTMLDialogElement | null
	) {
		this.activeConnection = activeConnection;
		this.gameName = gameName;
		this.difficulties = difficulties;
		this.selectedDifficulty = selectedDifficulty;
		this.hintRewardSelectionModal = hintRewardSelectionModal;
	}

	generateGame(): void {
		this.stopwatch();
	}

	completeGame(): void {
		if (!this.activeConnection) {
			return;
		}

		if (this.gameTimerInterval) {
			clearInterval(this.gameTimerInterval);
			this.gameTimerInterval = undefined;
		}

		this.hintLocationOptionsLocationIds = this.activeConnection.generateRandomUnhintedLocations(
			this.determineHintCountFromDifficulty()
		);

		if (this.hintLocationOptionsLocationIds.length > 0) {
			this.hintRewardSelectionModal?.showModal();
		}
	}

	forefitGame(): void {
		if (!this.activeConnection) {
			return;
		}

		if (this.gameTimerInterval) {
			clearInterval(this.gameTimerInterval);
		}

		this.clearGameState();
	}

	determineHintCountFromDifficulty(): number {
		return 0;
	}

	clearGameState(): void {
		// clear derived active puzzle state
		this.gameTimer = 0;
		this.gameTimerInterval = undefined;

		// clear hint information
		this.hintRewardSelectionIndex = -1;
		this.hintLocationOptionsLocationIds = [];
	}

	stopwatch(): void {
		this.gameTimerInterval ??= setInterval(() => {
			this.gameTimer++;
		}, 1000);
	}
}
