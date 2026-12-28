import { getSudoku } from 'sudoku-gen';
import { GenericGame } from '$lib/components/games/game.svelte';
import { Connection } from '$lib/clients/connection.svelte';
import type { GameDifficulty } from '$lib/types/difficulty.type';
import type { Difficulty } from 'sudoku-gen/dist/types/difficulty.type';
import type { Sudoku } from 'sudoku-gen/dist/types/sudoku.type';

export class SudokuGame extends GenericGame {
	// sudoku data from sudoku-gen
	sudoku = $state<Sudoku>();
	isActive = $derived<boolean>(!!this.sudoku);
	focusedCellValue = $state<number>(0);

	// derived puzzle information
	puzzleInitial = $derived<string | undefined>(this.sudoku?.puzzle);
	puzzleSolution = $derived<string | undefined>(this.sudoku?.solution);
	puzzleActive = $derived.by<(number | null)[][] | undefined>(() => {
		let rows = [];
		const sudokuPuzzle = this.sudoku?.puzzle;
		if (!sudokuPuzzle) {
			return;
		}

		// create 9 substring arrays to define each row
		for (let i = 0; i < sudokuPuzzle.length; i += 9) {
			rows.push(sudokuPuzzle.slice(i, i + 9));
		}

		// split substring in each array into individual array items
		rows = rows.map((row) => {
			return row.split('');
		});

		// map array items to number/null
		rows = rows.map((row) => {
			return row.map((value) => {
				if (value !== '-') {
					return Number(value);
				} else {
					return null;
				}
			});
		});

		return rows;
	});

	// puzzle state
	puzzleValid = $state(false);
	puzzleValidError = $state(false);

	isNotationViewEnabled = $state(false);
	isNotationInputEnabled = $state(false);

	constructor(activeConnection: Connection, hintRewardSelectionModal: HTMLDialogElement | null) {
		const difficulties: GameDifficulty[] = [
			{ label: 'Easy', value: 'easy', description: 'One random hint' },
			{
				label: 'Medium',
				value: 'medium',
				description: 'Choose from three hints, item names visible'
			},
			{
				label: 'Hard',
				value: 'hard',
				description: 'Choose from three hints, item names and types visible'
			},
			{
				label: 'Expert',
				value: 'expert',
				description: 'Choose from three hints, item names and types visible, plus one random hint'
			}
		];
		const selectedDifficulty: GameDifficulty = difficulties[0];

		super(activeConnection, 'Sudoku', difficulties, selectedDifficulty, hintRewardSelectionModal);
	}

	// override methods for game handling
	public generateGame(): void {
		super.generateGame();
		this.sudoku = getSudoku(this.selectedDifficulty?.value as Difficulty);
	}

	public completeGame(): void {
		super.completeGame();

		if (!this.activeConnection) {
			return;
		}

		this.hintLocationOptionsLocationIds = this.activeConnection.generateRandomUnhintedLocations(
			this.determineHintCount()
		);

		if (this.hintLocationOptionsLocationIds.length > 0) {
			this.hintRewardSelectionModal?.showModal();
		}
	}

	public forefitGame(): void {
		super.forefitGame();
	}

	public determineHintCount(): number {
		super.determineHintCount();

		if (!this.selectedDifficulty) {
			return 0;
		}

		let hintsToGenerate = 0;
		if (this.selectedDifficulty.value === 'easy') {
			hintsToGenerate = 1;
		} else if (
			this.selectedDifficulty.value === 'medium' ||
			this.selectedDifficulty.value === 'hard'
		) {
			hintsToGenerate = 3;
		} else if (this.selectedDifficulty.value === 'expert') {
			hintsToGenerate = 4;
		}

		return hintsToGenerate;
	}

	public clearGameState(): void {
		super.clearGameState();

		// clear puzzle state
		this.sudoku = undefined;

		this.puzzleValid = false;
		this.puzzleValidError = false;

		this.isNotationInputEnabled = false;
		this.isNotationViewEnabled = false;
	}

	// game-specific logic
	public updateSudokuPuzzleCell = (i: number, j: number, value: string): void => {
		if (!this.puzzleActive) {
			return;
		}
		this.puzzleActive[i][j] = Number(value);
		this.puzzleActive = [...this.puzzleActive];
	};

	public checkCellStartingCell(i: number, j: number): boolean {
		if (!this.puzzleInitial) {
			return true;
		}
		return this.puzzleInitial.at(i * 9 + j) === '-' ? false : true;
	}

	public checkPuzzleValid(): void {
		if (!this.puzzleActive) {
			return;
		}

		const puzzleFlatToString = this.puzzleActive.flat().join('');
		this.puzzleValid = puzzleFlatToString === this.puzzleSolution;

		if (this.puzzleValid) {
			this.completeGame();
		} else {
			this.puzzleValidError = true;
			setTimeout(() => {
				this.puzzleValidError = false;
			}, 5000);
		}
	}
}
