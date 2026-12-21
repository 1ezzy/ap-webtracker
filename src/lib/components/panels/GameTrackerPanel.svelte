<script lang="ts">
	import { connectionManager } from '$lib/clients/connection-manager.svelte';
	import HintTrackerTable from '$lib/components/tables/HintTrackerTable.svelte';
	import CheckTrackerTable from '$lib/components/tables/CheckTrackerTable.svelte';
	import Sudoku from '$lib/components/misc/Sudoku.svelte';
	import GameTrackerPanelTableSubview from '$lib/components/panels/panel-subviews/GameTrackerPanelTableSubview.svelte';
	import GameTrackerPanelGameSubview from '$lib/components/panels/panel-subviews/GameTrackerPanelGameSubview.svelte';
	import type { Hint } from 'archipelago.js';
	import type { TableItem } from '$lib/types/table-item.types';
	import { getUserContext } from '../views/connected-view-context';

	const connectedViewConfiguration = $derived(getUserContext());
	let activeGameIndex = $derived(connectedViewConfiguration.activeGameIndex);
	let activeConnection = $derived(connectionManager.connections[activeGameIndex]);

	let subviewModel = $state({
		subviews: [
			{ tabLabel: 'Hints', subviewTitle: 'Hints' },
			{ tabLabel: 'Checks', subviewTitle: 'Remaining Checks' },
			{ tabLabel: 'Sudoku', subviewTitle: 'Sudoku Hintgame' }
		],
		selectedSubviewIndex: 0
	});

	let mappedHints = $derived.by<TableItem<Hint>[]>(() => {
		return activeConnection.hints.map((hint) => {
			return { item: hint, visible: true };
		});
	});
</script>

{#snippet hintTrackerTable(searchString: string)}
	<HintTrackerTable
		activeSlotName={activeConnection.slotName}
		subviewTitle={subviewModel.subviews[0].subviewTitle}
		items={mappedHints}
		{searchString}
	></HintTrackerTable>
{/snippet}

{#snippet checkTrackerTable(searchString: string)}
	<CheckTrackerTable
		{activeConnection}
		subviewTitle={subviewModel.subviews[1].subviewTitle}
		checks={activeConnection.remainingItems}
		{searchString}
	></CheckTrackerTable>
{/snippet}

{#snippet sudokuGame()}
	<Sudoku></Sudoku>
{/snippet}

{#snippet hintsBadges()}
	<div class="badge badge-md badge-secondary md:badge-lg">
		Hint Points: {activeConnection.hintPoints}pts
	</div>
	<div class="badge badge-md badge-success md:badge-lg">
		Next Hint Cost: {activeConnection.hintCost}pts
	</div>
{/snippet}

{#snippet checksBadges()}
	<div class="badge badge-md badge-secondary md:badge-lg">
		Checks Obtained: {activeConnection.numChecksObtained}
	</div>
	<div class="badge badge-md badge-success md:badge-lg">
		Checks Remaining: {activeConnection.checksTotal - activeConnection.numChecksObtained}
	</div>
{/snippet}

{#snippet sudokuBadges()}
	<div class="badge badge-md badge-success md:badge-lg">New!</div>
{/snippet}

{#snippet hintsTab()}
	<input
		type="radio"
		class="tab mb-2"
		name="game-tracker-panel-tabs-1"
		value="game-tracker-panel-tab-1"
		aria-label="Hints"
		checked
		onclick={() => {
			subviewModel.selectedSubviewIndex = 0;
		}}
	/>
	<div class="tab-content overflow-y-hidden">
		<GameTrackerPanelTableSubview
			subviewTitle={subviewModel.subviews[subviewModel.selectedSubviewIndex].subviewTitle}
			badges={hintsBadges}
			trackerWidget={hintTrackerTable}
		></GameTrackerPanelTableSubview>
	</div>
{/snippet}

{#snippet checksTab()}
	<input
		type="radio"
		class="tab mb-2"
		name="game-tracker-panel-tabs-1"
		value="game-tracker-panel-tab-2"
		aria-label="Checks"
		onclick={() => {
			subviewModel.selectedSubviewIndex = 1;
		}}
	/>
	<div class="tab-content overflow-y-hidden">
		<GameTrackerPanelTableSubview
			subviewTitle={subviewModel.subviews[subviewModel.selectedSubviewIndex].subviewTitle}
			badges={checksBadges}
			trackerWidget={checkTrackerTable}
		></GameTrackerPanelTableSubview>
	</div>
{/snippet}

{#snippet sudokuTab()}
	<input
		type="radio"
		class="tab mb-2"
		name="game-tracker-panel-tabs-1"
		value="game-tracker-panel-tab-3"
		aria-label="Sudoku"
		onclick={() => {
			subviewModel.selectedSubviewIndex = 2;
		}}
	/>
	<div class="tab-content overflow-y-hidden">
		<GameTrackerPanelGameSubview
			subviewTitle={subviewModel.subviews[subviewModel.selectedSubviewIndex].subviewTitle}
			badges={sudokuBadges}
			trackerWidget={sudokuGame}
		></GameTrackerPanelGameSubview>
	</div>
{/snippet}

<div class={['flex h-full w-full flex-col gap-4 overflow-hidden']}>
	<h2
		class={[
			'w-full items-center gap-2 text-fluid-base md:flex md:text-fluid-lg',
			'overflow-hidden  text-nowrap text-ellipsis'
		]}
	>
		Game Tracker - {activeConnection.gameName}
	</h2>
	<div class="tabs-box tabs h-full w-full overflow-y-hidden border-4 border-primary p-4 md:p-8">
		{@render hintsTab()}
		{@render checksTab()}
		{@render sudokuTab()}
	</div>
</div>
