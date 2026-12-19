<script lang="ts">
	import { connectionManager } from '$lib/clients/connection-manager.svelte';
	import HintTrackerTable from '$lib/components/tables/HintTrackerTable.svelte';
	import CheckTrackerTable from '$lib/components/tables/CheckTrackerTable.svelte';
	import GameTrackerPanelSubview from '$lib/components/panels/GameTrackerPanelSubview.svelte';
	import type { Hint } from 'archipelago.js';
	import type { TableItem } from '$lib/types/table-item.types';
	import { getUserContext } from '../views/connected-view-context';

	const connectedViewConfiguration = $derived(getUserContext());
	let activeGameIndex = $derived(connectedViewConfiguration.activeGameIndex);
	let activeConnection = $derived(connectionManager.connections[activeGameIndex]);

	let subviewModel = $state({
		subviews: ['Hints', 'Checks'],
		selectedSubviewIndex: 0
	});

	let mappedHints = $derived.by<TableItem<Hint>[]>(() => {
		return activeConnection.hints.map((hint) => {
			return { item: hint, visible: true };
		});
	});
</script>

{#snippet hintTrackerTable()}
	<HintTrackerTable activeSlotName={activeConnection.slotName} items={mappedHints}
	></HintTrackerTable>
{/snippet}

{#snippet checkTrackerTable()}
	<CheckTrackerTable
		activeSlotName={activeConnection.slotName}
		checks={activeConnection.remainingItems}
	></CheckTrackerTable>
{/snippet}

{#snippet hintsBadges()}
	<div class="badge badge-lg badge-primary">
		Hint Points: {activeConnection.hintPoints}pts
	</div>
	<div class="badge badge-lg badge-primary">
		Next Hint Cost: {activeConnection.hintCost}pts
	</div>
{/snippet}

{#snippet checksBadges()}
	<div class="badge badge-lg badge-primary">
		Checks Obtained: {activeConnection.checksObtained}
	</div>
	<div class="badge badge-lg badge-primary">
		Checks Remaining: ${activeConnection.checksTotal - activeConnection.checksObtained}
	</div>
{/snippet}

<div class={['flex h-full w-full flex-col gap-4 overflow-hidden']}>
	<h2 class="flex items-center gap-2 text-fluid-lg">Game Tracker - {activeConnection.gameName}</h2>
	<div class="tabs-box tabs h-full w-full overflow-y-hidden border-4 border-primary p-8">
		<input
			type="radio"
			class="tab mb-2"
			name="tabs-1"
			aria-label="Hints"
			checked
			onclick={() => {
				subviewModel.selectedSubviewIndex = 0;
			}}
		/>
		<div class="tab-content overflow-y-hidden">
			<GameTrackerPanelSubview
				badges={hintsBadges}
				subviewTitle={subviewModel.subviews[subviewModel.selectedSubviewIndex]}
				trackerTable={hintTrackerTable}
				// tableFilters={hintTrackerTableFilters}
			></GameTrackerPanelSubview>
		</div>

		<input
			type="radio"
			class="tab mb-2"
			name="tabs-1"
			aria-label="Checks"
			onclick={() => {
				subviewModel.selectedSubviewIndex = 1;
			}}
		/>
		<div class="tab-content overflow-y-hidden">
			<GameTrackerPanelSubview
				badges={checksBadges}
				subviewTitle={subviewModel.subviews[subviewModel.selectedSubviewIndex]}
				trackerTable={checkTrackerTable}
				// tableFilters={hintTrackerTableFilters}
			></GameTrackerPanelSubview>
		</div>
	</div>
</div>
