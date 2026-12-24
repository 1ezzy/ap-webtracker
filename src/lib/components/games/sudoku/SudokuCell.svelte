<script lang="ts">
	import type { SudokuGame } from '$lib/components/games/sudoku/sudoku-game.svelte';

	let {
		sudoku,
		cellValue = $bindable(),
		isCellStartingCell,
		i,
		j
	}: {
		sudoku: SudokuGame;
		cellValue: number | null;
		isCellStartingCell: boolean;
		i: number;
		j: number;
	} = $props();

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
			sudoku.updateSudokuPuzzleCell(i, j, inputValue);
		}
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

	const handleStartingCellClicked = (cellValue: number | null): void => {
		if (cellValue) {
			if (sudoku.focusedCellValue && sudoku.focusedCellValue === cellValue) {
				sudoku.focusedCellValue = 0;
			} else {
				sudoku.focusedCellValue = cellValue;
			}
		}
	};

	const handleCellMouseDown = (cellValue: number | null): void => {
		if (cellValue) {
			if (sudoku.focusedCellValue && sudoku.focusedCellValue === cellValue) {
				sudoku.focusedCellValue = 0;
			} else {
				sudoku.focusedCellValue = cellValue;
			}
		} else {
			sudoku.focusedCellValue = 0;
		}
	};
</script>

<div
	class={[
		'flex aspect-square h-full w-full items-center justify-center p-1',
		'text-fluid-base text-black',
		{ 'cursor-text': !isCellStartingCell }
	]}
>
	{#if isCellStartingCell}
		<button
			class={[
				'h-full w-full cursor-pointer text-primary',
				{ 'inset-ring-4 inset-ring-primary': sudoku.focusedCellValue === cellValue }
			]}
			onmousedown={() => {
				handleStartingCellClicked(cellValue);
			}}
		>
			{cellValue}
		</button>
	{:else}
		<input
			class={[
				'h-full w-full appearance-none text-center',
				{ 'inset-ring-4 inset-ring-primary': sudoku.focusedCellValue === cellValue },
				'outline-none focus:inset-ring-4 focus:inset-ring-success'
			]}
			type="number"
			bind:value={cellValue}
			onkeydown={(event) => handleCellKeydown(cellValue, event)}
			oninput={(event) => handleCellInput(i, j, event)}
			onmousedown={() => handleCellMouseDown(cellValue)}
		/>
	{/if}
</div>
