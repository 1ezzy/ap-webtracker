import type { Connection } from '$lib/clients/connection.svelte';
import { GenericGame } from '$lib/games/game.svelte';
import { generate, type GeneratedPuzzle } from 'bridges-generator';
import type { LocalStorageStore } from '$lib/stores/local-storage.svelte';
import type { GameDifficulty } from '$lib/types/difficulty.type';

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

	activeBoard = $state<string[][]>();
	activeBoardColor = $state<string>('color-white');

	isActive = $derived<boolean>(false);
	gameComplete = $derived.by(() => {
		if (!this.activeBoard || this.activeBoard.length === 0) {
			return false;
		}
		if (!this.solution || this.solution.length === 0) {
			return false;
		}
		const cellStatuses = this.activeBoard.map((boardRow, i) => {
			return boardRow.map((boardCell, j) => {
				return boardCell === this.solution[i][j];
			});
		});
		return cellStatuses.flat().every((value) => value === true);
	});

	gameWon = $state(false);
	showGameEndScreen = $state(false);

	points = $state<LocalStorageStore<number>>();

	activeCellIndex = $state<number[]>([]);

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

		super(activeConnection, 'Hashi', difficulties, selectedDifficulty, hintRewardSelectionModal);
		this.points = hintPoints;
	}

	public generateGame(): void {
		super.generateGame();

		this.hashi = generate(this.size, this.size, this.numIslands, this.doubleBridgePercent);

		this.isActive = true;
		this.activeBoard = this.puzzle.map((puzzleRow) =>
			puzzleRow.map((value) => {
				return value.toString();
			})
		);
	}

	public forefitGame(): void {
		super.forefitGame();

		this.clearGameState();
	}

	public clearGameState(): void {
		super.clearGameState();

		this.isActive = false;
		this.hashi = undefined;
		this.gameWon = false;
		this.showGameEndScreen = false;
		this.activeBoardColor = 'color-white';
	}

	public completeWonGame(): void {
		this.gameWon = true;
		clearInterval(this.gameTimerInterval);
		setTimeout(() => this.colorBoardElementsSuccess(), 2000);
		setTimeout(() => this.toggleGameEndScreen(), 5000);
		setTimeout(() => this.completeGame(), 7000);
	}

	public completeGame(): void {
		super.completeGame();

		if (!this.points) {
			return;
		}

		this.points.value += this.getHashiPointReward();

		this.clearGameState();
	}

	public determineHintCount(): number {
		super.determineHintCount();

		return 3;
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

	public handleCellClicked(i: number, j: number): void {
		if (this.activeCellIndex.length === 0) {
			this.activeCellIndex = [i, j];
		} else {
			const cellClickedIndex = [i, j];
			const canCellsConnect = this.checkIfCellsCanConnect(cellClickedIndex);

			if (canCellsConnect) {
				this.createBridgeBetweenCells(cellClickedIndex);
			} else {
				this.activeCellIndex = cellClickedIndex;
			}
		}
	}

	public checkCellActive(i: number, j: number): boolean {
		const checkedCellIndex = [i, j];
		return (
			this.activeCellIndex.length === checkedCellIndex.length &&
			this.activeCellIndex.every((value, index) => value === checkedCellIndex[index])
		);
	}

	public checkCellNeighbors(i: number, j: number): number[] {
		if (!this.activeBoard || this.activeBoard.length === 0) {
			return [0, 0, 0, 0];
		}

		const cellChecks = [];
		// check cell above current cell, if one exists
		if (i > 0) {
			if (this.activeBoard[i - 1][j] === '|') {
				cellChecks.push(1);
			} else if (this.activeBoard[i - 1][j] === '$') {
				cellChecks.push(2);
			} else {
				cellChecks.push(0);
			}
		} else {
			cellChecks.push(0);
		}

		// check cell below current cell, if one exists
		if (i < this.size - 1) {
			if (this.activeBoard[i + 1][j] === '|') {
				cellChecks.push(1);
			} else if (this.activeBoard[i + 1][j] === '$') {
				cellChecks.push(2);
			} else {
				cellChecks.push(0);
			}
		} else {
			cellChecks.push(0);
		}

		// check cell left of current cell, if one exists
		if (j > 0) {
			if (this.activeBoard[i][j - 1] === '-') {
				cellChecks.push(1);
			} else if (this.activeBoard[i][j - 1] === '=') {
				cellChecks.push(2);
			} else {
				cellChecks.push(0);
			}
		} else {
			cellChecks.push(0);
		}

		// check cell right of current cell, if one exists
		if (j < this.size - 1) {
			if (this.activeBoard[i][j + 1] === '-') {
				cellChecks.push(1);
			} else if (this.activeBoard[i][j + 1] === '=') {
				cellChecks.push(2);
			} else {
				cellChecks.push(0);
			}
		} else {
			cellChecks.push(0);
		}

		return cellChecks;
	}

	private checkIfCellsCanConnect(cellClickedIndex: number[]): boolean {
		return this.activeCellIndex.some((value, index) => value === cellClickedIndex[index]);
	}

	private createBridgeBetweenCells(cellClickedIndex: number[]): void {
		if (!this.activeBoard) {
			return;
		}

		const matchingDimensionIndex = this.activeCellIndex
			.map((value, index) => {
				const indexOfValue = cellClickedIndex.indexOf(value);
				return index !== -1 && index !== indexOfValue;
			})
			.indexOf(true);

		if (matchingDimensionIndex === 0) {
			this.buildVerticalBridge(cellClickedIndex);
			this.activeCellIndex = [];
		} else if (matchingDimensionIndex === 1) {
			this.buildHorizontalBridge(cellClickedIndex);
			this.activeCellIndex = [];
		}
	}

	private buildHorizontalBridge(cellClickedIndex: number[]): void {
		if (!this.activeBoard) {
			return;
		}

		const rowIndex = cellClickedIndex[0];
		const [colStartIndex, colEndIndex] = [
			cellClickedIndex[1],
			Number(this.activeCellIndex[1])
		].sort((a: number, b: number) => {
			return a - b;
		});

		const canBuildHorizontalBridge = this.canHorizontalBridgeBeBuilt(
			rowIndex,
			colStartIndex,
			colEndIndex
		);
		if (canBuildHorizontalBridge) {
			this.activeBoard[rowIndex] = this.activeBoard[rowIndex].map((value, index) => {
				if (index <= colStartIndex || index >= colEndIndex) {
					return value;
				} else {
					if (value === '0') {
						return '-';
					} else if (value === '-') {
						return '=';
					} else {
						return '0';
					}
				}
			});
		}
	}

	private canHorizontalBridgeBeBuilt(
		rowIndex: number,
		colStartIndex: number,
		colEndIndex: number
	): boolean {
		if (!this.activeBoard) {
			return false;
		}

		return this.activeBoard[rowIndex]
			.map((value, index) => {
				if (index <= colStartIndex || index >= colEndIndex) {
					return true;
				} else {
					if (value === '0' || value === '-' || value === '=') {
						return true;
					} else {
						return false;
					}
				}
			})
			.every((value) => value === true);
	}

	private buildVerticalBridge(cellClickedIndex: number[]) {
		if (!this.activeBoard) {
			return;
		}

		const colIndex = cellClickedIndex[1];
		const [rowStartIndex, rowEndIndex] = [
			cellClickedIndex[0],
			Number(this.activeCellIndex[0])
		].sort((a: number, b: number) => {
			return a - b;
		});

		const canBuildVerticalBridge = this.canVerticalBridgeBeBuilt(
			colIndex,
			rowStartIndex,
			rowEndIndex
		);
		if (canBuildVerticalBridge) {
			for (let i = 0; i < this.size; i++) {
				if (i > rowStartIndex && i < rowEndIndex) {
					const cellValue = this.activeBoard[i][colIndex];
					let replacementChar;

					if (cellValue === '0') {
						replacementChar = '|';
					} else if (cellValue === '|') {
						replacementChar = '$';
					} else {
						replacementChar = '0';
					}

					this.activeBoard[i].splice(colIndex, 1, replacementChar);
				}
			}
		}
	}

	private canVerticalBridgeBeBuilt(
		colIndex: number,
		rowStartIndex: number,
		rowEndIndex: number
	): boolean {
		if (!this.activeBoard) {
			return false;
		}

		let canBuildVerticalBridge = true;
		for (let i = 0; i < this.size; i++) {
			if (i > rowStartIndex && i < rowEndIndex) {
				const cellValue = this.activeBoard[i][colIndex];

				if (cellValue === '-' || cellValue === '=') {
					canBuildVerticalBridge = false;
				}
			}
		}

		return canBuildVerticalBridge;
	}

	private colorBoardElementsSuccess(): void {
		this.activeBoardColor = 'color-success';
	}

	private toggleGameEndScreen(): void {
		this.showGameEndScreen = true;
	}

	private getHashiPointReward(): number {
		if (this.selectedDifficulty?.value === 'seven') {
			return 5;
		} else if (this.selectedDifficulty?.value === 'ten') {
			return 10;
		} else if (this.selectedDifficulty?.value === 'fifteen') {
			return 20;
		} else {
			return 0;
		}
	}
}
