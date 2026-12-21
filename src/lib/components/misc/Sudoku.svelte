<script lang="ts">
	import { getSudoku } from 'sudoku-gen';

	const sudoku = $state(getSudoku('easy'));
	const sudokuRows = $derived.by(() => {
		let rows = [];
		let sudokuPuzzle = sudoku.puzzle;

		for (let i = 0; i < sudokuPuzzle.length; i += 9) {
			rows.push(sudokuPuzzle.slice(i, i + 9));
		}
		return rows;
	});

	const getCellBorderClasses = (i: number, j: number) => {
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
</script>

<div class="flex h-full gap-4 2xl:gap-8">
	<div class="aspect-square rounded-md border-4 border-primary">
		<div
			class="grid aspect-square grid-cols-9 grid-rows-9 items-center justify-items-center border-4 border-black bg-white"
		>
			{#each sudokuRows as row, i (i)}
				{#each row as cell, j (j)}
					<div
						class={[
							'flex h-full w-full items-center justify-center',
							'text-fluid-base text-black',
							getCellBorderClasses(i, j)
						]}
					>
						{cell !== '-' ? cell : ''}
					</div>
				{/each}
			{/each}
		</div>
	</div>
	<div class="w-full bg-amber-300"></div>
</div>
