<script lang="ts">
	import { connectionManager } from '$lib/clients/connection-manager.svelte';
	import HintTrackerTable from '$lib/components/tables/HintTrackerTable.svelte';
	import CheckTrackerTable from '$lib/components/tables/CheckTrackerTable.svelte';
	import GameTrackerTableSubpanel from '$lib/components/panels/GameTrackerTableSubpanel.svelte';
	import TabWrapper from '$lib/components/misc/TabWrapper.svelte';
	import { getUserContext } from '$lib/components/views/view-context';
	import type { Hint } from 'archipelago.js';
	import type { TableItem } from '$lib/types/table-item.types';
	import type { SubviewlModel } from '$lib/types/subview.types';

	const viewConfiguration = $derived(getUserContext());
	let activeConnectionIndex = $derived(viewConfiguration.activeConnectionIndex);
	let activeConnection = $derived(connectionManager.connections[activeConnectionIndex]);

	let subviewModel = $state<SubviewlModel>({
		subviews: [
			{ tabLabel: 'Hints', subviewTitle: 'Hints', subviewTabSnippet: hintsTab },
			{
				tabLabel: 'Checks',
				subviewTitle: 'Remaining Checks',
				subviewTabSnippet: checksTab
			}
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

{#snippet hintsTab()}
	<GameTrackerTableSubpanel
		subviewTitle={subviewModel.subviews[subviewModel.selectedSubviewIndex].subviewTitle}
		badges={hintsBadges}
		trackerWidget={hintTrackerTable}
	></GameTrackerTableSubpanel>
{/snippet}

{#snippet checksTab()}
	<GameTrackerTableSubpanel
		subviewTitle={subviewModel.subviews[subviewModel.selectedSubviewIndex].subviewTitle}
		badges={checksBadges}
		trackerWidget={checkTrackerTable}
	></GameTrackerTableSubpanel>
{/snippet}

<div class={['flex h-256 w-full flex-col gap-4 overflow-hidden max-lg:max-h-256 lg:h-full']}>
	<h2 class={['w-full gap-2 text-fluid-base md:text-fluid-lg', 'text-nowrap text-ellipsis']}>
		Game Tracker - {activeConnection.gameName}
	</h2>
	<div class="tabs-box tabs h-full w-full overflow-y-hidden border-4 border-primary p-4 md:p-8">
		{#each subviewModel.subviews as tab, index (index)}
			<TabWrapper {index} {subviewModel} tabLabel={tab.tabLabel} tabContent={tab.subviewTabSnippet}
			></TabWrapper>
		{/each}
	</div>
</div>
