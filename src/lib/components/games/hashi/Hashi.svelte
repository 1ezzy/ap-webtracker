<script lang="ts">
	import { connectionManager } from '$lib/clients/connection-manager.svelte';
	import GameStartScreen from '$lib/components/games/GameStartScreen.svelte';
	import GameShell from '$lib/components/games/GameShell.svelte';
	import HintRewardSelections from '$lib/components/games/HintRewardSelections.svelte';
	import HintRewardSelectionModal from '$lib/components/games/HintRewardSelectionModal.svelte';
	import { viewConfigurationStore } from '$lib/stores/view-configuration-store.svelte';
	import { HashiGame } from '$lib/games/hashi-game.svelte';

	let modal = $state<HTMLDialogElement | null>(null);

	const viewConfiguration = viewConfigurationStore;
	let activeConnectionIndex = $derived(viewConfiguration.activeConnectionIndex);
	let activeConnection = $derived(connectionManager.connections[activeConnectionIndex]);

	let hashi = $derived(new HashiGame(activeConnection, modal));

	let checksRemaining = $derived(activeConnection.checksTotal - activeConnection.numChecksObtained);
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

{#snippet hashiStartSidePanel()}
	<span class="text-center text-fluid-2xl underline">Slot Information for {hashi.gameName}</span>
	<div class="flex flex-col items-center justify-center gap-4 text-center">
		<span class="text-fluid-lg">
			Slot Name:
			<span class="text-accent">{activeConnection.slotName}</span>
		</span>
		<span class="badge badge-accent">{checksRemaining} checks remaining</span>
	</div>
{/snippet}

{#snippet hashiBoard()}

{/snippet}

{#snippet hashiActiveSidePanel()}

{/snippet}

{#snippet hintRewardSelections()}
	<HintRewardSelections game={hashi}></HintRewardSelections>
{/snippet}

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
	gameGridDimensions={[hashi.rows, hashi.cols]}
	gameActive={hashi.isActive}
	gameStartScreen={hashiStartScreen}
	gameBoard={hashiBoard}
	gameStartSidePanel={hashiStartSidePanel}
	gameBoardSidePanel={hashiActiveSidePanel}
></GameShell>
