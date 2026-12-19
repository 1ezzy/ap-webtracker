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

{#snippet hintTrackerTable(searchString: string | undefined)}
	<HintTrackerTable activeSlotName={activeConnection.slotName} items={mappedHints} {searchString}
	></HintTrackerTable>
{/snippet}

{#snippet checkTrackerTable(searchString: string | undefined)}
	<CheckTrackerTable
		activeSlotName={activeConnection.slotName}
		checks={activeConnection.remainingItems}
		{searchString}
	></CheckTrackerTable>
{/snippet}

{#snippet hintsBadges()}
	<div class="badge badge-md badge-info md:badge-lg">
		Hint Points: {activeConnection.hintPoints}pts
	</div>
	<div class="badge badge-md badge-success md:badge-lg">
		Next Hint Cost: {activeConnection.hintCost}pts
	</div>
{/snippet}

{#snippet checksBadges()}
	<div class="badge badge-md badge-info md:badge-lg">
		Checks Obtained: {activeConnection.checksObtained}
	</div>
	<div class="badge badge-md badge-success md:badge-lg">
		Checks Remaining: {activeConnection.checksTotal - activeConnection.checksObtained}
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
