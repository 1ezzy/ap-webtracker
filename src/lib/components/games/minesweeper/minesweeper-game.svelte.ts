import { GenericGame } from '$lib/components/games/game.svelte';
import { Connection } from '$lib/clients/connection.svelte';
import type { GameDifficulty } from '$lib/types/difficulty.type';

export type GameCell = {
	isMine: boolean;
	isFlagged: boolean;
	revealed: boolean;
	adjacentMines: number;
};

export class MinesweeperGame extends GenericGame {
	gameBoard = $state<GameCell[][]>([]);
	isActive = $derived<boolean>(false);
	bombColor = $state<string>('text-black');

	numRows = $state<number>();
	numCols = $state<number>();

	// puzzle state
	gameComplete = $derived.by(() => {
		if (this.gameBoard.length === 0) {
			return false;
		}
		if (this.gameFailed) {
			return false;
		}

		const cellStatuses = this.gameBoard.map((gameRow) => {
			return gameRow.map((gameCell) => {
				return (gameCell.revealed && !gameCell.isMine) || gameCell.isMine;
			});
		});
		return cellStatuses.flat().every((value) => value === true);
	});

	gameWon = $state(false);
	gameFailed = $state(false);
	showGameEndScreen = $state(false);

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

		this.isActive = true;

		const [boardRows, boardCols, numMines] = this.getBoardDimensionsFromDifficulty();
		this.initializeBoard(boardRows, boardCols, numMines);
	}

	public completeWonGame(): void {
		this.gameWon = true;
		setTimeout(() => this.revealAllTiles(), 2000);
		setTimeout(() => this.makeBombsDefuse(), 4000);
		setTimeout(() => this.toggleGameEndScreen(), 7000);
		setTimeout(() => this.completeGame(), 9000);
	}

	public completeGame(): void {
		super.completeGame();

		this.clearGameState();
	}

	public completeFailedGame(): void {
		this.startGameFailSequence();
	}

	public forefitGame(): void {
		super.forefitGame();

		this.clearGameState();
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

	public clearGameState(): void {
		super.clearGameState();

		this.isActive = false;
		this.gameBoard = [];
		this.bombColor = 'text-black';
		this.numRows = 0;
		this.numCols = 0;

		this.gameFailed = false;
		this.gameWon = false;
		this.showGameEndScreen = false;
	}

	// game-specific logic
	public startNewGame(): void {
		this.forefitGame();
		this.generateGame();
	}

	public revealCell(row: number, col: number): void {
		if (!this.numRows || !this.numCols) {
			return;
		}
		if (row < 0 || row >= this.numRows || col < 0 || col >= this.numCols) {
			return;
		}
		if (this.gameBoard[row][col].revealed) {
			return;
		}

		this.gameBoard[row][col].revealed = true;
		if (this.gameBoard[row][col].isMine) {
			this.completeFailedGame();
		} else if (this.gameBoard[row][col].adjacentMines === 0) {
			for (let deltaX = -1; deltaX <= 1; deltaX++) {
				for (let deltaY = -1; deltaY <= 1; deltaY++) {
					this.revealCell(row + deltaX, col + deltaY);
				}
			}
		}
	}

	private initializeBoard(numRows: number, numCols: number, numMines: number): void {
		// game board generation logic derived from GeeksForGeeks
		// https://www.geeksforgeeks.org/html/create-a-minesweeper-game-using-html-css-javascript/

		// initialize class variables
		this.numRows = numRows;
		this.numCols = numCols;

		// seed board
		for (let i = 0; i < numRows; i++) {
			this.gameBoard[i] = [];
			for (let j = 0; j < numCols; j++) {
				this.gameBoard[i][j] = {
					isMine: false,
					isFlagged: false,
					revealed: false,
					adjacentMines: 0
				};
			}
		}

		// randomly place mines
		let minesPlaced = 0;
		while (minesPlaced < numMines) {
			const randomRow = Math.floor(Math.random() * numRows);
			const randomCol = Math.floor(Math.random() * numCols);

			if (!this.gameBoard[randomRow][randomCol].isMine) {
				this.gameBoard[randomRow][randomCol].isMine = true;
				minesPlaced++;
			}
		}

		// calculate the number of adjacent bombs for each space
		for (let i = 0; i < numRows; i++) {
			for (let j = 0; j < numCols; j++) {
				if (!this.gameBoard[i][j].isMine) {
					let mineCount = 0;
					for (let deltaX = -1; deltaX <= 1; deltaX++) {
						for (let deltaY = -1; deltaY <= 1; deltaY++) {
							const neighborX = i + deltaX;
							const neighborY = j + deltaY;

							const hasNeighborX = neighborX >= 0 && neighborX < numRows;
							const hasNeighborY = neighborY >= 0 && neighborY < numCols;

							if (hasNeighborX && hasNeighborY) {
								const isNeighborMine = this.gameBoard[neighborX][neighborY].isMine;
								if (isNeighborMine) {
									mineCount++;
								}
							}
						}
					}
					this.gameBoard[i][j].adjacentMines = mineCount;
				}
			}
		}
	}

	private getBoardDimensionsFromDifficulty(): number[] {
		if (this.selectedDifficulty?.value === 'beginner') {
			return [9, 9, 10];
		} else if (this.selectedDifficulty?.value === 'intermediate') {
			return [16, 16, 40];
		} else if (this.selectedDifficulty?.value === 'expert') {
			return [16, 30, 99];
		}

		return [0, 0];
	}

	private startGameFailSequence(): void {
		this.gameFailed = true;
		setTimeout(() => this.revealAllTiles(), 2000);
		setTimeout(() => this.makeBombsExplode(), 4000);
		setTimeout(() => this.toggleGameEndScreen(), 7000);
		setTimeout(() => this.forefitGame(), 9000);
	}

	private revealAllTiles(): void {
		for (const row of this.gameBoard) {
			for (const cell of row) {
				cell.revealed = true;
			}
		}
	}

	private makeBombsExplode(): void {
		const bombInterval = setInterval(() => {
			if (this.bombColor === 'text-red-500') {
				this.bombColor = 'text-amber-500';
			} else {
				this.bombColor = 'text-red-500';
			}
		}, 200);
		setTimeout(() => clearInterval(bombInterval), 3000);
	}

	private makeBombsDefuse(): void {
		this.bombColor = 'text-success';
	}

	private toggleGameEndScreen(): void {
		this.showGameEndScreen = true;
	}
}
