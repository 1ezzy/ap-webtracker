<script lang="ts">
	import type { SudokuGame } from '$lib/components/games/sudoku/sudoku-game.svelte';
	import SudokuCellOverlay from '$lib/components/games/sudoku/SudokuCellOverlay.svelte';

	let {
		i,
		j,
		sudoku,
		cellValue = $bindable(),
		isCellStartingCell,
		isNotationViewEnabled,
		isNotationInputEnabled
	}: {
		i: number;
		j: number;
		sudoku: SudokuGame;
		cellValue: number | null;
		isCellStartingCell: boolean;
		isNotationViewEnabled: boolean;
		isNotationInputEnabled: boolean;
	} = $props();

	let notationNums = $state<number[]>([]);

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
			sudoku.focusedCellValue = Number(inputValue);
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

		if (isNotationInputEnabled) {
			const inputValue = Number(event.key.valueOf());
			if (inputValue < 1 || inputValue > 9) {
				event.preventDefault();
				return;
			}

			if (notationNums.includes(inputValue)) {
				notationNums = notationNums.filter((num) => {
					return num !== inputValue;
				});
			} else {
				notationNums.push(inputValue);
			}

			event.preventDefault();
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
				return;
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
		'relative flex aspect-square h-full w-full p-1',
		'text-fluid-base text-black',
		{ 'cursor-text': !isCellStartingCell }
	]}
>
	{#if !isCellStartingCell && isNotationViewEnabled && !cellValue}
		<SudokuCellOverlay {notationNums}></SudokuCellOverlay>
	{/if}
	{#if isCellStartingCell}
		<button
			class={[
				'aspect-square h-full w-full cursor-pointer text-primary',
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
				'aspect-square h-full w-full text-center',
				'appearance-none outline-none focus:inset-ring-4 ',
				{ 'focus:inset-ring-success': !isNotationInputEnabled },
				{
					'focus:inset-ring-secondary ': isNotationInputEnabled
				},

				{ 'inset-ring-4 inset-ring-primary': sudoku.focusedCellValue === cellValue }
			]}
			type="number"
			bind:value={cellValue}
			onkeydown={(event) => handleCellKeydown(cellValue, event)}
			oninput={(event) => handleCellInput(i, j, event)}
			onmousedown={() => handleCellMouseDown(cellValue)}
		/>
	{/if}
</div>
