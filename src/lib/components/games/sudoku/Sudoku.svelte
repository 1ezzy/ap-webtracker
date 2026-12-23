<script lang="ts">
	import { Item } from 'archipelago.js';
	import { connectionManager } from '$lib/clients/connection-manager.svelte';
	import logo from '$lib/assets/images/archipelago-logo.webp';
	import Trophy from '@lucide/svelte/icons/trophy';
	import GameShell from '$lib/components/games/GameShell.svelte';
	import GameStartScreen from '$lib/components/games/GameStartScreen.svelte';
	import HintRewardSelectionModal from '$lib/components/games/HintRewardSelectionModal.svelte';
	import { SudokuGame } from '$lib/components/games/sudoku/sudoku-game.svelte';
	import { getUserContext } from '../../views/connected-view-context';

	let modal = $state<HTMLDialogElement | null>(null);

	const connectedViewConfiguration = $derived(getUserContext());
	let activeConnectionIndex = $derived(connectedViewConfiguration.activeConnectionIndex);
	let activeConnection = $derived(connectionManager.connections[activeConnectionIndex]);

	let sudoku = $derived(new SudokuGame(activeConnection, modal));

	let checksRemaining = $derived(activeConnection.checksTotal - activeConnection.numChecksObtained);

	const getCellBorderTailwindClasses = (i: number, j: number): string => {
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
			classes = classes.concat('border-b-zinc-400 ');
		}
		if (j % 3 === 2) {
			classes = classes.concat('border-r-black ');
		} else {
			classes = classes.concat('border-r-zinc-400 ');
		}

		return classes;
	};

	const getCellWrapperBorderTailwindClasses = (i: number, j: number): string => {
		let borderClassesBottom =
			'before:content-[""] before:absolute before:bg-black before:bottom-0 before:left-0 before:w-full before:h-1 ';
		let borderClassesRight =
			'after:bottom-0 after:right-0 after:w-1 after:h-full after:content-[""] after:absolute after:bg-black  ';

		let returnString = '';
		if (i % 3 === 2 && i !== 8) {
			returnString += borderClassesBottom;
		}
		if (j % 3 === 2 && j !== 8) {
			returnString += borderClassesRight;
		}

		return returnString;
	};

	const getItemClassification = (option: Item): string => {
		if (option.progression) {
			return 'Progression Item';
		} else if (option.useful) {
			return 'Useful Item';
		} else if (option.trap) {
			return 'Trap';
		} else if (option.filler) {
			return 'Filler Item';
		}

		return 'Unknown Item';
	};

	const getItemClassificationTailwindClass = (option: Item): string => {
		if (option.progression) {
			return 'text-green-500';
		} else if (option.useful) {
			return 'text-yellow-500';
		} else if (option.trap) {
			return 'text-red-500';
		} else if (option.filler) {
			return 'text-black';
		}

		return 'text-black';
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
			sudoku.updateSudokuPuzzleCell(i, j, inputValue);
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

	const handleCheckValidClicked = (): void => {
		sudoku.checkPuzzleValid();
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
</script>

{#snippet sudokuStartScreen()}
	<GameStartScreen
		gameName="Sudoku"
		difficulties={sudoku.difficulties}
		bind:selectedDifficulty={sudoku.selectedDifficulty}
		generateGame={() => {
			sudoku.generateGame();
		}}
	></GameStartScreen>
{/snippet}

{#snippet sudokuStartSidePanel()}
	<span class="text-center text-fluid-xl">Slot Information for {sudoku.gameName}</span>
	<div class="flex flex-col gap-2 rounded-md bg-accent p-4 text-center text-accent-content">
		<span class="text-fluid-lg underline">{activeConnection.slotName}</span>
		<span class="text-fluid-base">{checksRemaining} checks remaining</span>
	</div>
{/snippet}

{#snippet sudokuBoard()}
	<div
		class="grid aspect-square grid-cols-9 grid-rows-9 items-center justify-items-center border-4 border-black"
	>
		{#each sudoku.puzzleActive as row, i (i)}
			{#each row as cell, j (j)}
				<div class={['relative flex h-full w-full', getCellWrapperBorderTailwindClasses(i, j)]}>
					{let cellValue = $derived(cell)}
					{let isCellStartingCell = $derived(sudoku.checkCellStartingCell(i, j))}
					{@render sudokuBoardCell(cellValue, isCellStartingCell, i, j)}
				</div>
			{/each}
		{/each}
	</div>
{/snippet}

{#snippet sudokuBoardCell(
	cellValue: number | null,
	isCellStartingCell: boolean,
	i: number,
	j: number
)}
	<div
		class={[
			'flex h-full w-full items-center justify-center p-px',
			'text-fluid-base text-black',
			{ 'cursor-text': !isCellStartingCell },
			getCellBorderTailwindClasses(i, j)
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
				value={cellValue}
				onkeydown={(event) => handleCellKeydown(cellValue, event)}
				oninput={(event) => handleCellInput(i, j, event)}
				onmousedown={() => handleCellMouseDown(cellValue)}
			/>
		{/if}
	</div>
{/snippet}

{#snippet sudokuActiveSidePanel()}
	<div class="flex flex-col items-center gap-2">
		<span class="text-center text-fluid-xl">{sudoku.selectedDifficulty?.label} Sudoku</span>
		<span class="flex w-fit gap-1 text-center text-fluid-base">
			{sudoku.gameTimerFormatted[0].toString().padStart(2, '0')}
			<span class="animate-pulse">:</span>
			{sudoku.gameTimerFormatted[1].toString().padStart(2, '0')}
			<span class="animate-pulse">:</span>
			{sudoku.gameTimerFormatted[2].toString().padStart(2, '0')}
		</span>
	</div>
	<div class="my-auto flex flex-col gap-4 text-center">
		{#if sudoku.puzzleValid}
			<button
				class="btn btn-accent btn-lg"
				onclick={() => {
					sudoku.forefitGame();
				}}
			>
				Start New Puzzle
			</button>
		{:else}
			{#if sudoku.puzzleValidError}
				<div
					role="tooltip"
					class="tooltip-open tooltip tooltip-error"
					data-tip="Puzzle still invalid!"
				>
					<button class="btn btn-disabled bg-error text-error-content btn-lg">Check Puzzle</button>
				</div>
			{:else}
				<button
					class="btn btn-accent btn-lg"
					onclick={() => {
						handleCheckValidClicked();
					}}
				>
					Check Puzzle
				</button>
			{/if}

			<button
				class="btn btn-accent btn-lg"
				onclick={() => {
					sudoku.forefitGame();
				}}
			>
				Forefit
			</button>
		{/if}
	</div>
	<div class="flex flex-col gap-2 text-center">
		<span class="text-center text-fluid-xl">Completion Status</span>
		<span
			class={[
				'text-center text-fluid-base',
				{ 'text-error': !sudoku.puzzleValid },
				{ 'text-success': sudoku.puzzleValid }
			]}
		>
			{sudoku.puzzleValid ? 'Complete!' : 'Incomplete'}
		</span>
	</div>
{/snippet}

{#snippet hintRewardSelections()}
	{#if sudoku.hintRewardOptions && sudoku.hintRewardOptions.length > 3}
		{let hintRewardOptionsBonusOption = $derived(sudoku.hintRewardOptions[3])}
		<div role="alert" class="mb-2 alert alert-success">
			<Trophy></Trophy>
			<span>
				Bonus Hint: {hintRewardOptionsBonusOption?.name} for {hintRewardOptionsBonusOption?.receiver}
			</span>
		</div>
	{/if}
	<div
		class={['grid grid-cols-(--reward-cols) flex-row justify-items-center gap-8']}
		style:--reward-cols={`repeat(${Math.min(3, sudoku.hintRewardOptions?.length ?? 0)},minmax(0, 1fr))`}
	>
		{#each sudoku.hintRewardOptions?.slice(0, 3) as option, index (index)}
			{@render hoverRewardCard(option, index)}
		{/each}
	</div>
{/snippet}

{#snippet hoverRewardCard(item: Item | undefined, index: number)}
	{#if item}
		<!-- svelte-ignore a11y_click_events_have_key_events -->

		<div
			class="hover-3d"
			role="button"
			tabindex={1}
			onclick={() => {
				sudoku.hintRewardSelectionIndex = index;
			}}
		>
			<div
				class={[
					'h-80 w-60 p-4',
					'grid grid-rows-3 justify-items-center gap-8',
					'rounded-md border-4 border-white bg-white/70',
					'ring-offset-2 ring-offset-base-100',
					{ 'ring-4 ring-success ': sudoku.hintRewardSelectionIndex === index }
				]}
			>
				<div class="flex h-fit w-full items-start justify-center rounded-md bg-black/80 p-2">
					<span class="line-clamp-2 text-center text-fluid-sm wrap-break-word">{item.name}</span>
				</div>
				<div class="h-full max-h-full self-center">
					<img class="aspect-square h-full" src={logo} alt="Archipelago Logo" />
				</div>

				<div
					class="flex h-fit w-full items-center justify-center self-end rounded-md bg-white/80 p-2"
				>
					{#if sudoku.selectedDifficulty?.value === 'hard' || sudoku.selectedDifficulty?.value === 'expert'}
						<span class={['text-center text-fluid-xs', getItemClassificationTailwindClass(item)]}>
							{getItemClassification(item)}
						</span>
					{:else}
						<span class="text-center text-fluid-xs text-black"> Unknown item type </span>
					{/if}
				</div>
			</div>
			<div></div>
			<div></div>
			<div></div>
			<div></div>
			<div></div>
			<div></div>
			<div></div>
			<div></div>
		</div>
	{/if}
{/snippet}

<HintRewardSelectionModal
	bind:modal
	{activeConnection}
	hintRewardOptions={sudoku.hintRewardOptions}
	hintRewardSelectionIndex={sudoku.hintRewardSelectionIndex}
	gameDifficulty={sudoku.selectedDifficulty?.label}
	rewardSelectionSnippet={hintRewardSelections}
	clearGameState={() => {
		sudoku.clearGameState();
	}}
></HintRewardSelectionModal>
<GameShell
	gameActive={sudoku.isActive}
	gameErrors={sudoku.puzzleValidError}
	gameStartScreen={sudokuStartScreen}
	gameBoard={sudokuBoard}
	gameStartSidePanel={sudokuStartSidePanel}
	gameBoardSidePanel={sudokuActiveSidePanel}
></GameShell>
