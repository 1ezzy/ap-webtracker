<script lang="ts">
	import { getSudoku } from 'sudoku-gen';
	// import { connectionManager } from '$lib/clients/connection-manager.svelte';
	// import { getUserContext } from '../views/connected-view-context';

	// const connectedViewConfiguration = $derived(getUserContext());
	// let activeGameIndex = $derived(connectedViewConfiguration.activeGameIndex);
	// let activeConnection = $derived(connectionManager.connections[activeGameIndex]);

	let sudoku = $state(getSudoku('easy'));
	let puzzleInitial = $state(sudoku.puzzle);
	let puzzleSolution = $state(sudoku.solution);
	let puzzleValid = $state(false);
	let puzzleActive = $derived.by(() => {
		let rows = [];
		let sudokuPuzzle = sudoku.puzzle;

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
		return puzzleInitial.at(i * 9 + j) === '-' ? false : true;
	};

	const checkPuzzleValid = (): void => {
		const puzzleFlatToString = puzzleActive.flat().join('');
		puzzleValid = puzzleFlatToString === puzzleSolution;
	};

	const updateSudokuPuzzleCell = (i: number, j: number, value: string): void => {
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

<div class="flex h-full gap-4 2xl:gap-8">
	<div class="aspect-square rounded-md border-4 border-primary">
		<div
			class="grid aspect-square grid-cols-9 grid-rows-9 items-center justify-items-center border-4 border-black bg-white"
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
	<div class="w-full rounded-md border-4 border-primary p-4">
		<button
			class="btn btn-primary"
			onclick={() => {
				checkPuzzleValid();
			}}>Check Puzzle</button
		>
		<div class="">
			{#if puzzleValid}
				complete!
			{:else}
				incomplete
			{/if}
		</div>
	</div>
</div>
