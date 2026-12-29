<script lang="ts">
	import { connectionManager } from '$lib/clients/connection-manager.svelte';
	import GameShell from '$lib/components/games/GameShell.svelte';
	import GameStartScreen from '$lib/components/games/GameStartScreen.svelte';
	import GameBoard from '$lib/components/games/GameBoard.svelte';
	import ChessBoardCell from '$lib/components/games/chess-puzzle/ChessBoardCell.svelte';
	import HintRewardSelectionModal from '$lib/components/games/HintRewardSelectionModal.svelte';
	import HintRewardSelections from '$lib/components/games/HintRewardSelections.svelte';
	import { ChessPuzzleGame } from '$lib/games/chess-puzzle-game.svelte';
	import { viewConfigurationStore } from '$lib/stores/view-configuration-store.svelte';
	import { localStorageStore } from '$lib/stores/local-storage.svelte';

	let modal = $state<HTMLDialogElement | null>(null);

	const viewConfiguration = viewConfigurationStore;
	let activeConnectionIndex = $derived(viewConfiguration.activeConnectionIndex);
	let activeConnection = $derived(connectionManager.connections[activeConnectionIndex]);

	let checksRemaining = $derived(activeConnection.checksTotal - activeConnection.numChecksObtained);

	let hintPoints = localStorageStore('hint-game-points', 0);

	let chessPuzzle = $derived(new ChessPuzzleGame(activeConnection, modal, hintPoints));
</script>

{#snippet chessPuzzleStartScreen()}
	<GameStartScreen
		gameName="Chess Puzzles"
		difficulties={chessPuzzle.difficulties}
		bind:selectedDifficulty={chessPuzzle.selectedDifficulty}
		generateGame={() => {
			chessPuzzle.generateGame();
		}}
	></GameStartScreen>
{/snippet}

{#snippet chessPuzzleStartSidePanel()}
	<span class="text-center text-fluid-2xl underline"> Slot Information </span>
	<div class="flex flex-col items-center justify-center gap-4 text-center">
		<span class="text-fluid-xl">
			Slot Name:
			<span class="text-accent">{activeConnection.slotName}</span>
		</span>
		<span class="badge badge-accent">{checksRemaining} checks remaining</span>
	</div>
	<div class="flex flex-col items-center justify-center gap-4 text-center">
		<span class="text-center text-fluid-xl">
			AP Webtracker Hint Points:
			<span class="text-accent">{hintPoints.value}</span>
		</span>
		{#if hintPoints.value < 10}
			<div
				class="tooltip tooltip-bottom"
				data-tip="You need {10 - hintPoints.value} more hint points to get a hint"
			>
				<button class="btn btn-accent btn-xl" disabled> Redeem AP Webtracker Hint Points </button>
			</div>
		{:else}
			<button
				class="btn btn-accent btn-xl"
				onclick={() => {
					chessPuzzle.redeemHintPoints();
				}}
			>
				Redeem AP Webtracker Hint Points
			</button>
		{/if}
	</div>
{/snippet}

{#snippet chessPuzzleEndScreen()}
	{#if chessPuzzle.puzzleCompleted}
		<div class="flex h-full w-full flex-col items-center justify-center gap-2 text-green-500">
			<span class="text-fluid-xl">You won</span>
			<span class="text-fluid-sm">Good job!</span>
		</div>
	{:else if chessPuzzle.puzzleFailed}
		<div class="flex h-full w-full flex-col items-center justify-center gap-2 text-red-500">
			<span class="text-fluid-xl">You lost</span>
			<span class="text-fluid-sm">That sucks</span>
		</div>
	{/if}
{/snippet}

{#snippet chessPuzzleBoard()}
	<GameBoard
		rows={chessPuzzle.size}
		cols={chessPuzzle.size}
		gameGridColor="color-white"
		gameGridOffsetColor="color-white"
	>
		{#each chessPuzzle.activeBoard as row, i (i)}
			{#each row, j (j)}
				<ChessBoardCell {chessPuzzle} {i} {j}></ChessBoardCell>
			{/each}
		{/each}
	</GameBoard>
{/snippet}

{#snippet chessPuzzleActiveSidePanel()}
	<div class="flex flex-col items-center gap-2">
		<span class="text-center text-fluid-xl">
			{chessPuzzle.selectedDifficulty?.label} Minesweeper
		</span>
		<span class="flex w-fit gap-1 text-center text-fluid-base">
			{chessPuzzle.gameTimerFormatted[0].toString().padStart(2, '0')}
			<span class="animate-pulse">:</span>
			{chessPuzzle.gameTimerFormatted[1].toString().padStart(2, '0')}
			<span class="animate-pulse">:</span>
			{chessPuzzle.gameTimerFormatted[2].toString().padStart(2, '0')}
		</span>
	</div>
	<div class="flex flex-col gap-4 text-center">
		{#if chessPuzzle.isActive}
			<button
				class="btn btn-accent btn-xl"
				onclick={() => {
					chessPuzzle.forefitGame();
				}}
			>
				Start New Game
			</button>
		{/if}
	</div>
{/snippet}

{#snippet hintRewardSelections()}
	<HintRewardSelections game={chessPuzzle}></HintRewardSelections>
{/snippet}

<HintRewardSelectionModal
	bind:modal
	hintRewardOptions={chessPuzzle.hintRewardOptions}
	hintRewardSelectionIndex={chessPuzzle.hintRewardSelectionIndex}
	rewardSelectionSnippet={hintRewardSelections}
	confirmHintRewardSelections={() => {
		chessPuzzle.confirmHintRewardSelection();
	}}
></HintRewardSelectionModal>
<GameShell
	gameGridDimensions={[chessPuzzle.size, chessPuzzle.size]}
	gameActive={chessPuzzle.isActive}
	gameStartScreen={chessPuzzleStartScreen}
	gameEndScreen={chessPuzzleEndScreen}
	gameBoard={chessPuzzleBoard}
	gameStartSidePanel={chessPuzzleStartSidePanel}
	gameBoardSidePanel={chessPuzzleActiveSidePanel}
	showGameEndScreen={chessPuzzle.showGameEndScreen}
	gameErrors={chessPuzzle.puzzleFailed}
	gameWon={chessPuzzle.puzzleCompleted}
	preventCursor={chessPuzzle.puzzleFailed || chessPuzzle.puzzleCompleted}
></GameShell>
