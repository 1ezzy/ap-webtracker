<script lang="ts">
	import { getSudoku } from 'sudoku-gen';
	import { connectionManager } from '$lib/clients/connection-manager.svelte';
	import { getUserContext } from '../views/connected-view-context';

	const connectedViewConfiguration = $derived(getUserContext());
	let activeGameIndex = $derived(connectedViewConfiguration.activeGameIndex);
	let activeConnection = $derived(connectionManager.connections[activeGameIndex]);

	let sudoku = $state(getSudoku('easy'));
	let sudokuPuzzleInitial = $state(sudoku.puzzle);
	let sudokuPuzzle = $derived.by(() => {
		let rows = [];
		let sudokuPuzzle = sudoku.puzzle;

		for (let i = 0; i < sudokuPuzzle.length; i += 9) {
			rows.push(sudokuPuzzle.slice(i, i + 9));
		}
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
		return sudokuPuzzleInitial.at(i * 9 + j) === '-' ? false : true;
	};
</script>

<div class="flex h-full gap-4 2xl:gap-8">
	<div class="aspect-square rounded-md border-4 border-primary">
		<div
			class="grid aspect-square grid-cols-9 grid-rows-9 items-center justify-items-center border-4 border-black bg-white"
		>
			{#each sudokuPuzzle as row, i (i)}
				{#each row as cell, j (j)}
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
								'h-full w-full text-center',
								'inset-ring-success outline-none focus:inset-ring-4',
								{ 'cursor-pointer': !isCellDisabled },
								{ 'cursor-not-allowed': isCellDisabled }
							]}
							value={cell !== '-' ? cell : ''}
							maxlength="1"
							disabled={isCellDisabled}
						/>
					</div>
				{/each}
			{/each}
		</div>
	</div>
	<div class="w-full rounded-md border-4 border-primary p-4">
		<button
			class="btn btn-primary"
			onclick={async () => {
				await activeConnection.hintLocation();
			}}>Send Hint</button
		>
	</div>
</div>
