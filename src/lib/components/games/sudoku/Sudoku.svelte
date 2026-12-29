<script lang="ts">
	import { connectionManager } from '$lib/clients/connection-manager.svelte';
	import Pencil from '@lucide/svelte/icons/pencil';
	import PencilOff from '@lucide/svelte/icons/pencil-off';
	import Eye from '@lucide/svelte/icons/eye';
	import EyeOff from '@lucide/svelte/icons/eye-off';
	import GameShell from '$lib/components/games/GameShell.svelte';
	import GameStartScreen from '$lib/components/games/GameStartScreen.svelte';
	import GameBoard from '$lib/components/games/GameBoard.svelte';
	import HintRewardSelectionModal from '$lib/components/games/HintRewardSelectionModal.svelte';
	import { SudokuGame } from '$lib/games/sudoku-game.svelte';
	import SudokuCell from '$lib/components/games/sudoku/SudokuCell.svelte';
	import { viewConfigurationStore } from '$lib/stores/view-configuration-store.svelte';
	import HintRewardSelections from '../HintRewardSelections.svelte';

	let modal = $state<HTMLDialogElement | null>(null);

	const viewConfiguration = viewConfigurationStore;
	let activeConnectionIndex = $derived(viewConfiguration.activeConnectionIndex);
	let activeConnection = $derived(connectionManager.connections[activeConnectionIndex]);

	let sudoku = $derived(new SudokuGame(activeConnection, modal));

	let checksRemaining = $derived(activeConnection.checksTotal - activeConnection.numChecksObtained);

	const handleCheckValidClicked = (): void => {
		sudoku.checkPuzzleValid();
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
	<span class="text-center text-fluid-2xl underline">Slot Information for {sudoku.gameName}</span>
	<div class="flex flex-col items-center justify-center gap-4 text-center">
		<span class="text-fluid-lg">
			Slot Name:
			<span class="text-accent">{activeConnection.slotName}</span>
		</span>
		<span class="badge badge-accent">{checksRemaining} checks remaining</span>
	</div>
{/snippet}

{#snippet sudokuBoard()}
	<GameBoard
		rows={9}
		cols={9}
		gameGridColor="color-white"
		gameGridOffsetColor="color-game-board-offset"
	>
		{#each sudoku.puzzleActive as row, i (i)}
			{#each row as cell, j (j)}
				{let cellValue = $derived(cell)}
				{let isCellStartingCell = $derived(sudoku.checkCellStartingCell(i, j))}

				<SudokuCell
					{i}
					{j}
					{sudoku}
					{isCellStartingCell}
					isNotationViewEnabled={sudoku.isNotationViewEnabled}
					isNotationInputEnabled={sudoku.isNotationInputEnabled && !cellValue}
					bind:cellValue
				></SudokuCell>
			{/each}
		{/each}
	</GameBoard>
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
	{@render sudokuActiveSidePanelNotationButtons()}
	{@render sudokuActiveSidePanelGameButtons()}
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

{#snippet sudokuActiveSidePanelGameButtons()}
	<div class="flex w-full flex-col gap-4 text-center">
		{#if sudoku.puzzleValid}
			<button
				class="btn btn-accent btn-xl"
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
					<button class="btn btn-disabled bg-error text-error-content btn-xl">Check Puzzle</button>
				</div>
			{:else}
				<button
					class="btn btn-accent btn-xl"
					onclick={() => {
						handleCheckValidClicked();
					}}
				>
					Check Puzzle
				</button>
			{/if}
			<button
				class="btn btn-accent btn-xl"
				onclick={() => {
					sudoku.forefitGame();
				}}
			>
				Forefit
			</button>
		{/if}
	</div>
{/snippet}

{#snippet sudokuActiveSidePanelNotationButtons()}
	<div class="flex w-full flex-col gap-4 text-center">
		<button
			class="btn gap-2 btn-accent btn-xl"
			onclick={() => {
				sudoku.isNotationViewEnabled = !sudoku.isNotationViewEnabled;
				if (sudoku.isNotationViewEnabled === false) {
					sudoku.isNotationInputEnabled = false;
				}
			}}
		>
			{#if !sudoku.isNotationViewEnabled}
				<Eye></Eye>
			{:else}
				<EyeOff></EyeOff>
			{/if}
			{sudoku.isNotationViewEnabled ? 'Disable Notation Visibility' : 'Enable Notation Visibility'}
		</button>
		{#if sudoku.isNotationViewEnabled}
			<button
				class="btn gap-2 btn-accent btn-xl"
				onclick={() => {
					sudoku.isNotationInputEnabled = !sudoku.isNotationInputEnabled;
				}}
			>
				{#if !sudoku.isNotationInputEnabled}
					<Pencil></Pencil>
				{:else}
					<PencilOff></PencilOff>
				{/if}
				{sudoku.isNotationInputEnabled ? 'Disable Notation Input' : 'Enable Notation Input'}
			</button>
		{/if}
	</div>
{/snippet}

{#snippet hintRewardSelections()}
	<HintRewardSelections game={sudoku}></HintRewardSelections>
{/snippet}

<HintRewardSelectionModal
	bind:modal
	hintRewardOptions={sudoku.hintRewardOptions}
	hintRewardSelectionIndex={sudoku.hintRewardSelectionIndex}
	gameDifficulty={sudoku.selectedDifficulty?.label}
	rewardSelectionSnippet={hintRewardSelections}
	confirmHintRewardSelections={() => {
		sudoku.confirmHintRewardSelection();
	}}
></HintRewardSelectionModal>
<GameShell
	gameGridDimensions={[sudoku.puzzleActive?.length ?? 0, sudoku.puzzleActive?.length ?? 0]}
	gameActive={sudoku.isActive}
	gameErrors={sudoku.puzzleValidError}
	gameStartScreen={sudokuStartScreen}
	gameBoard={sudokuBoard}
	gameStartSidePanel={sudokuStartSidePanel}
	gameBoardSidePanel={sudokuActiveSidePanel}
></GameShell>
