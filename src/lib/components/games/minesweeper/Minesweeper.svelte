<script lang="ts">
	import { connectionManager } from '$lib/clients/connection-manager.svelte';
	import GameShell from '$lib/components/games/GameShell.svelte';
	import GameStartScreen from '$lib/components/games/GameStartScreen.svelte';
	import GameBoard from '$lib/components/games/GameBoard.svelte';
	import MinesweeperCell from '$lib/components/games/minesweeper/MinesweeperCell.svelte';
	import HintRewardSelectionModal from '$lib/components/games/HintRewardSelectionModal.svelte';
	import { MinesweeperGame } from '$lib/games/minesweeper-game.svelte';
	import { viewConfigurationStore } from '$lib/stores/view-configuration-store.svelte';
	import { localStorageStore } from '$lib/stores/local-storage.svelte';
	import HintRewardSelections from '../HintRewardSelections.svelte';

	let modal = $state<HTMLDialogElement | null>(null);

	const viewConfiguration = viewConfigurationStore;
	let activeConnectionIndex = $derived(viewConfiguration.activeConnectionIndex);
	let activeConnection = $derived(connectionManager.connections[activeConnectionIndex]);

	let minesweeperPoints = localStorageStore('minesweeper-points', 0);

	let minesweeper = $derived(new MinesweeperGame(activeConnection, modal, minesweeperPoints));
	let gameComplete = $derived(minesweeper.gameComplete);

	let checksRemaining = $derived(activeConnection.checksTotal - activeConnection.numChecksObtained);

	$effect(() => {
		if (gameComplete) {
			minesweeper.completeWonGame();
		}
	});
</script>

{#snippet minesweeperStartScreen()}
	<GameStartScreen
		gameName="Minesweeper"
		difficulties={minesweeper.difficulties}
		bind:selectedDifficulty={minesweeper.selectedDifficulty}
		generateGame={() => {
			minesweeper.generateGame();
		}}
	></GameStartScreen>
{/snippet}

{#snippet minesweeperStartSidePanel()}
	<span class="text-center text-fluid-2xl underline">
		Slot Information for {minesweeper.gameName}
	</span>
	<div class="flex flex-col items-center justify-center gap-4 text-center">
		<span class="text-fluid-lg">
			Slot Name:
			<span class="text-accent">{activeConnection.slotName}</span>
		</span>
		<span class="badge badge-accent">{checksRemaining} checks remaining</span>
	</div>
	<div class="flex flex-col items-center justify-center gap-4 text-center">
		<span class="text-center text-fluid-xl">
			Minesweeper Hint Points:
			<span class="text-accent">{minesweeperPoints.value}</span>
		</span>
		{#if minesweeperPoints.value < 10}
			<div
				class="tooltip tooltip-bottom"
				data-tip="You need {10 - minesweeperPoints.value} more hint points to get a hint"
			>
				<button class="btn btn-accent btn-xl" disabled> Redeem Minesweeper Hint Points </button>
			</div>
		{:else}
			<button
				class="btn btn-accent btn-xl"
				onclick={() => {
					minesweeper.redeemMinesweeperPoints();
				}}
			>
				Redeem Minesweeper Hint Points
			</button>
		{/if}
	</div>
{/snippet}

{#snippet minesweeperEndScreen()}
	{#if minesweeper.gameWon}
		<div class="flex h-full w-full flex-col items-center justify-center gap-2 text-green-500">
			<span class="text-fluid-xl">You won</span>
			<span class="text-fluid-sm">Good job!</span>
		</div>
	{:else if minesweeper.gameFailed}
		<div class="flex h-full w-full flex-col items-center justify-center gap-2 text-red-500">
			<span class="text-fluid-xl">You lost</span>
			<span class="text-fluid-sm">That sucks</span>
		</div>
	{/if}
{/snippet}

{#snippet minesweeperBoard()}
	<GameBoard
		rows={minesweeper.numRows}
		cols={minesweeper.numCols}
		gameGridColor="color-white"
		gameGridOffsetColor="color-white"
	>
		{#each minesweeper.gameBoard as row, i (i)}
			{#each row, j (j)}
				<MinesweeperCell {minesweeper} bind:cell={minesweeper.gameBoard[i][j]} row={i} col={j}
				></MinesweeperCell>
			{/each}
		{/each}
	</GameBoard>
{/snippet}

{#snippet minesweeperActiveSidePanel()}
	<div class="flex flex-col items-center gap-2">
		<span class="text-center text-fluid-xl">
			{minesweeper.selectedDifficulty?.label} Minesweeper
		</span>
		<span class="flex w-fit gap-1 text-center text-fluid-base">
			{minesweeper.gameTimerFormatted[0].toString().padStart(2, '0')}
			<span class="animate-pulse">:</span>
			{minesweeper.gameTimerFormatted[1].toString().padStart(2, '0')}
			<span class="animate-pulse">:</span>
			{minesweeper.gameTimerFormatted[2].toString().padStart(2, '0')}
		</span>
	</div>
	<div class="flex flex-col gap-4 text-center">
		{#if minesweeper.isActive}
			<button
				class="btn btn-accent btn-xl"
				onclick={() => {
					minesweeper.forefitGame();
				}}
			>
				Start New Game
			</button>
		{/if}
	</div>
{/snippet}

{#snippet hintRewardSelections()}
	<HintRewardSelections game={minesweeper}></HintRewardSelections>
{/snippet}

<HintRewardSelectionModal
	bind:modal
	hintRewardOptions={minesweeper.hintRewardOptions}
	hintRewardSelectionIndex={minesweeper.hintRewardSelectionIndex}
	rewardSelectionSnippet={hintRewardSelections}
	confirmHintRewardSelections={() => {
		minesweeper.confirmHintRewardSelection();
	}}
></HintRewardSelectionModal>
<GameShell
	gameGridDimensions={[minesweeper.numRows, minesweeper.numCols]}
	gameActive={minesweeper.isActive}
	gameStartScreen={minesweeperStartScreen}
	gameEndScreen={minesweeperEndScreen}
	gameBoard={minesweeperBoard}
	gameStartSidePanel={minesweeperStartSidePanel}
	gameBoardSidePanel={minesweeperActiveSidePanel}
	showGameEndScreen={minesweeper.showGameEndScreen}
	gameErrors={minesweeper.gameFailed}
	gameWon={minesweeper.gameWon}
	preventCursor={minesweeper.gameFailed || minesweeper.gameWon}
></GameShell>
