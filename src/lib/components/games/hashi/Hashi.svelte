<script lang="ts">
	import { connectionManager } from '$lib/clients/connection-manager.svelte';
	import GameStartScreen from '$lib/components/games/GameStartScreen.svelte';
	import GameShell from '$lib/components/games/GameShell.svelte';
	import HintRewardSelections from '$lib/components/games/HintRewardSelections.svelte';
	import HintRewardSelectionModal from '$lib/components/games/HintRewardSelectionModal.svelte';
	import HashiBoard from '$lib/components/games/hashi/HashiBoard.svelte';
	import HashiCell from '$lib/components/games/hashi/HashiCell.svelte';
	import { viewConfigurationStore } from '$lib/stores/view-configuration-store.svelte';
	import { HashiGame } from '$lib/games/hashi-game.svelte';
	import { localStorageStore } from '$lib/stores/local-storage.svelte';

	let modal = $state<HTMLDialogElement | null>(null);

	const viewConfiguration = viewConfigurationStore;
	let activeConnectionIndex = $derived(viewConfiguration.activeConnectionIndex);
	let activeConnection = $derived(connectionManager.connections[activeConnectionIndex]);

	let checksRemaining = $derived(activeConnection.checksTotal - activeConnection.numChecksObtained);

	let hintPoints = localStorageStore('hint-game-points', 0);

	let hashi = $derived(new HashiGame(activeConnection, modal, hintPoints));

	let gameComplete = $derived(hashi.gameComplete);
	$effect(() => {
		if (gameComplete) {
			hashi.completeWonGame();
		}
	});
</script>

{#snippet hashiStartScreen()}
	<GameStartScreen
		gameName="Hashi"
		difficulties={hashi.difficulties}
		bind:selectedDifficulty={hashi.selectedDifficulty}
		generateGame={() => {
			hashi.generateGame();
		}}
	></GameStartScreen>
{/snippet}

{#snippet hashiEndScreen()}
	{#if hashi.gameWon}
		<div class="flex h-full w-full flex-col items-center justify-center gap-2 text-green-500">
			<span class="text-fluid-xl">You won</span>
			<span class="text-fluid-sm">Good job!</span>
		</div>
	{/if}
{/snippet}

{#snippet hashiStartSidePanel()}
	<span class="text-center text-fluid-2xl underline">Slot Information for {hashi.gameName}</span>
	<div class="flex flex-col items-center justify-center gap-4 text-center">
		<span class="text-fluid-lg">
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
					hashi.redeemHintPoints();
				}}
			>
				Redeem AP Webtracker Hint Points
			</button>
		{/if}
	</div>
{/snippet}

{#snippet hashiBoard()}
	<HashiBoard size={hashi.size}>
		{#each hashi.activeBoard as row, i (i)}
			{#each row as cell, j (j)}
				{let cellValue = $derived(cell)}

				<HashiCell
					{i}
					{j}
					{hashi}
					cellActive={hashi.checkCellActive(i, j)}
					bind:cellValue
					handleCellClicked={(event) => {
						event.stopPropagation();
						hashi.handleCellClicked(i, j);
					}}
				></HashiCell>
			{/each}
		{/each}
	</HashiBoard>
{/snippet}

{#snippet hashiActiveSidePanel()}
	<div class="flex flex-col items-center gap-2">
		<span class="text-center text-fluid-xl">{hashi.selectedDifficulty?.label} Hashi</span>
		<span class="flex w-fit gap-1 text-center text-fluid-base">
			{hashi.gameTimerFormatted[0].toString().padStart(2, '0')}
			<span class="animate-pulse">:</span>
			{hashi.gameTimerFormatted[1].toString().padStart(2, '0')}
			<span class="animate-pulse">:</span>
			{hashi.gameTimerFormatted[2].toString().padStart(2, '0')}
		</span>
	</div>
	{@render hashiActiveSidePanelGameButtons()}
{/snippet}

{#snippet hashiActiveSidePanelGameButtons()}
	<div class="flex w-full flex-col gap-4 text-center">
		<button
			class="btn btn-accent btn-xl"
			onclick={() => {
				hashi.forefitGame();
			}}
		>
			Start New Game
		</button>
	</div>
{/snippet}

{#snippet hintRewardSelections()}
	<HintRewardSelections game={hashi}></HintRewardSelections>
{/snippet}

<svelte:window
	onclick={() => {
		if (hashi.activeCellIndex.length > 0) {
			hashi.activeCellIndex = [];
		}
	}}
/>

<HintRewardSelectionModal
	bind:modal
	hintRewardOptions={hashi.hintRewardOptions}
	hintRewardSelectionIndex={hashi.hintRewardSelectionIndex}
	gameDifficulty={hashi.selectedDifficulty?.label}
	rewardSelectionSnippet={hintRewardSelections}
	confirmHintRewardSelections={() => {
		hashi.confirmHintRewardSelection();
	}}
></HintRewardSelectionModal>
<GameShell
	gameGridDimensions={[hashi.size, hashi.size]}
	gameActive={hashi.isActive}
	gameStartScreen={hashiStartScreen}
	gameEndScreen={hashiEndScreen}
	gameBoard={hashiBoard}
	gameStartSidePanel={hashiStartSidePanel}
	gameBoardSidePanel={hashiActiveSidePanel}
	showGameEndScreen={hashi.showGameEndScreen}
	gameWon={hashi.gameWon}
	preventCursor={hashi.gameWon}
></GameShell>
