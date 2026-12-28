<script lang="ts">
	// import { connectionManager } from '$lib/clients/connection-manager.svelte';
	// import GameStartScreen from '$lib/components/games/GameStartScreen.svelte';
	// import { viewConfigurationStore } from '$lib/stores/view-configuration-store.svelte';
	// import { HashiGame } from '$lib/games/hashi-game.svelte';

	// let modal = $state<HTMLDialogElement | null>(null);

	// const viewConfiguration = viewConfigurationStore;
	// let activeConnectionIndex = $derived(viewConfiguration.activeConnectionIndex);
	// let activeConnection = $derived(connectionManager.connections[activeConnectionIndex]);

	// let hashi = $derived(new HashiGame(activeConnection, modal));

	// let checksRemaining = $derived(activeConnection.checksTotal - activeConnection.numChecksObtained);
</script>

<!-- {#snippet hashiStartScreen()}
	<GameStartScreen
		gameName="Hashi"
		difficulties={hashi.difficulties}
		bind:selectedDifficulty={hashi.selectedDifficulty}
		generateGame={() => {
			hashi.generateGame();
		}}
	></GameStartScreen>
{/snippet} -->

<!-- {#snippet hashiStartSidePanel()}
	<span class="text-center text-fluid-2xl underline">Slot Information for {sudoku.gameName}</span>
	<div class="flex flex-col items-center justify-center gap-4 text-center">
		<span class="text-fluid-lg">
			Slot Name:
			<span class="text-accent">{activeConnection.slotName}</span>
		</span>
		<span class="badge badge-accent">{checksRemaining} checks remaining</span>
	</div>
{/snippet} -->

<!-- {#snippet hashiBoard()}
{/snippet} -->

<!-- {#snippet hashiActiveSidePanel()}
{/snippet} -->

<!-- {#snippet hintRewardSelections()}
	<HintRewardSelections game={hashi}></HintRewardSelections>
{/snippet} -->

<!-- 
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
></GameShell> -->
