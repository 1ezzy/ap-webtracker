<script lang="ts">
	import { getSudoku } from 'sudoku-gen';
	import type { Difficulty } from 'sudoku-gen/dist/types/difficulty.type';
	import type { Sudoku } from 'sudoku-gen/dist/types/sudoku.type';
	// import { connectionManager } from '$lib/clients/connection-manager.svelte';
	// import { getUserContext } from '../views/connected-view-context';

	// const connectedViewConfiguration = $derived(getUserContext());
	// let activeGameIndex = $derived(connectedViewConfiguration.activeGameIndex);
	// let activeConnection = $derived(connectionManager.connections[activeGameIndex]);

	let selectedDifficulty = $state({ label: 'Easy', value: 'easy', description: 'One random hint' });
	let difficulties = $state([
		{ label: 'Easy', value: 'easy', description: 'One random hint' },
		{
			label: 'Medium',
			value: 'medium',
			description: 'Choose from three hints, receiving player visible'
		},
		{
			label: 'Hard',
			value: 'hard',
			description: 'Choose from three hints, receiving player and item type visible'
		},
		{
			label: 'Expert',
			value: 'expert',
			description:
				'Choose from three hints, receiving player and item type visible, plus one random hint'
		}
	]);

	let sudoku = $state<Sudoku | undefined>();
	let puzzleInitial = $derived(sudoku?.puzzle);
	let puzzleSolution = $derived(sudoku?.solution);
	let puzzleValid = $state(false);
	let puzzleActive = $derived.by(() => {
		let rows = [];
		let sudokuPuzzle = sudoku?.puzzle;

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

	let puzzleTimer = $state(0);

	const generatePuzzle = (): void => {
		sudoku = getSudoku(selectedDifficulty.value as Difficulty);
	};

	const getCellBorderClasses = (i: number, j: number): string => {
		let classes = '';

		if (i !== 8) {
			classes = classes.concat('border-b-4 ');
		}
		if (j !== 8) {
			classes = classes.concat('border-r-4 ');
		}

		if (i % 3 === 2) {
			classes = classes.concat('border-b-black ');
		} else {
			classes = classes.concat('border-b-zinc-500 ');
		}
		if (j % 3 === 2) {
			classes = classes.concat('border-r-black ');
		} else {
			classes = classes.concat('border-r-zinc-500 ');
		}

		return classes;
	};

	const checkCellDisabled = (i: number, j: number): boolean => {
		if (!puzzleInitial) {
			return true;
		}
		return puzzleInitial.at(i * 9 + j) === '-' ? false : true;
	};

	const checkPuzzleValid = (): void => {
		if (!puzzleActive) {
			return;
		}
		const puzzleFlatToString = puzzleActive.flat().join('');
		puzzleValid = puzzleFlatToString === puzzleSolution;
	};

	const updateSudokuPuzzleCell = (i: number, j: number, value: string): void => {
		if (!puzzleActive) {
			return;
		}
		puzzleActive[i][j] = Number(value);
		puzzleActive = [...puzzleActive];
	};

	const handleCellKeydown = (value: number | null, event: KeyboardEvent) => {
		if (
			event.getModifierState('Meta') ||
			event.getModifierState('Control') ||
			event.getModifierState('Alt')
		) {
			return;
		}

		if (event.key.length !== 1 || event.key === '\x00') {
			return;
		}

		if ((event.key < '1' || event.key > '9') && event.key !== '.' && event.key !== '-') {
			event.preventDefault();
		}

		if (value) {
			event.preventDefault();
		}
	};

	const handleCellInput = (
		i: number,
		j: number,
		event: Event & {
			currentTarget: EventTarget & HTMLInputElement;
		}
	) => {
		const inputValue = event.currentTarget.value;

		if (inputValue.length > 1) {
			event.preventDefault();
		} else {
			updateSudokuPuzzleCell(i, j, inputValue);
		}
	};
</script>

{#snippet sudokuStartView()}
	<div class="flex h-full items-center justify-center bg-white">
		<form class="flex flex-col items-center justify-center gap-8 p-8">
			<div class="flex flex-col items-center justify-center gap-2">
				<span class="text-fluid-lg text-black">AP Webtracker Sudoku</span>
				<button
					class="btn btn-success"
					onclick={() => {
						generatePuzzle();
					}}
				>
					Start Puzzle
				</button>
			</div>
			<div
				class="flex h-full w-full flex-col items-start justify-center gap-4 rounded-md bg-primary p-4"
			>
				{#each difficulties as difficulty (difficulty.value)}
					<div class="flex flex-col gap-1">
						<div class="flex items-center gap-1">
							<input
								type="radio"
								name="sudoku-difficulty-radios"
								class="radio border-2 radio-sm"
								checked={selectedDifficulty.value === difficulty.value}
								bind:value={difficulty.value}
								onclick={() => {
									selectedDifficulty = difficulty;
								}}
							/>
							<span class="text-fluid-sm text-primary-content">{difficulty.label}</span>
						</div>
						<div class="ml-6 text-fluid-xs">
							<span>{difficulty.description}</span>
						</div>
					</div>
				{/each}
			</div>
		</form>
	</div>
{/snippet}

{#snippet sudokuBoard()}
	<div class="flex h-full items-center justify-center bg-white">
		<div
			class="grid aspect-square grid-cols-9 grid-rows-9 items-center justify-items-center border-4 border-black"
		>
			{#each puzzleActive as row, i (i)}
				{#each row as cell, j (j)}
					{let cellValue = $derived(cell)}
					<div
						class={[
							'flex h-full w-full items-center justify-center p-px',
							'text-fluid-base text-black',
							getCellBorderClasses(i, j)
						]}
					>
						{let isCellDisabled = $state(checkCellDisabled(i, j))}
						<input
							class={[
								'h-full w-full appearance-none text-center',
								'inset-ring-success outline-none focus:inset-ring-4',
								{ 'cursor-pointer': !isCellDisabled },
								{ 'cursor-not-allowed': isCellDisabled }
							]}
							bind:value={cellValue}
							type="number"
							disabled={isCellDisabled}
							onkeydown={(event) => handleCellKeydown(cellValue, event)}
							oninput={(event) => handleCellInput(i, j, event)}
						/>
					</div>
				{/each}
			{/each}
		</div>
	</div>
{/snippet}

<div
	class="grid h-full grid-cols-1 grid-rows-[1fr_auto] gap-4 2xl:grid-cols-[auto_1fr] 2xl:grid-rows-1 2xl:gap-8"
>
	<div
		class="m-auto aspect-square h-full min-h-0 rounded-md border-4 border-primary 2xl:max-h-full"
	>
		{#if !sudoku}
			{@render sudokuStartView()}
		{:else}
			{@render sudokuBoard()}
		{/if}
	</div>
	<div class="w-full min-w-3xs rounded-md border-4 border-primary p-4 max-2xl:min-h-40">
		{#if !sudoku}
			<div class="flex h-full w-full flex-col items-center">
				<span class="text-center text-fluid-xl">Slot Information for Sudoku</span>
			</div>
		{:else}
			<div class="flex h-full w-full flex-col items-center">
				<span class="text-center text-fluid-xl">Sudoku - {selectedDifficulty.label}</span>
			</div>
		{/if}
	</div>
</div>
