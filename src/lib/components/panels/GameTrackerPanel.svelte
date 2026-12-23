<script lang="ts">
	import { connectionManager } from '$lib/clients/connection-manager.svelte';
	import HintTrackerTable from '$lib/components/tables/HintTrackerTable.svelte';
	import CheckTrackerTable from '$lib/components/tables/CheckTrackerTable.svelte';
	import Sudoku from '$lib/components/games/sudoku/Sudoku.svelte';
	import Minesweeper from '$lib/components/games/minesweeper/Minesweeper.svelte';
	import GameTrackerPanelTableSubview from '$lib/components/panels/panel-subviews/GameTrackerPanelTableSubview.svelte';
	import GameTrackerPanelGameSubview from '$lib/components/panels/panel-subviews/GameTrackerPanelGameSubview.svelte';
	import { getUserContext } from '../views/connected-view-context';
	import type { Hint } from 'archipelago.js';
	import type { TableItem } from '$lib/types/table-item.types';
	import type { Snippet } from 'svelte';

	const connectedViewConfiguration = $derived(getUserContext());
	let activeConnectionIndex = $derived(connectedViewConfiguration.activeConnectionIndex);
	let activeConnection = $derived(connectionManager.connections[activeConnectionIndex]);

	let subviewModel = $state({
		subviews: [
			{ tabLabel: 'Hints', subviewTitle: 'Hints', hideOnMobile: false, panelSnippet: hintsTab },
			{
				tabLabel: 'Checks',
				subviewTitle: 'Remaining Checks',
				hideOnMobile: false,
				panelSnippet: checksTab
			},
			{
				tabLabel: 'Sudoku',
				subviewTitle: 'Sudoku Hintgame',
				hideOnMobile: true,
				panelSnippet: sudokuTab
			},
			{
				tabLabel: 'Minesweeper',
				subviewTitle: 'Minesweeper Hintgame',
				hideOnMobile: true,
				panelSnippet: minesweeperTab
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

{#snippet sudokuGame()}
	<Sudoku></Sudoku>
{/snippet}

{#snippet minesweeperGame()}
	<Minesweeper></Minesweeper>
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

{#snippet newBadge()}
	<div class="badge badge-md badge-success md:badge-lg">New!</div>
{/snippet}

{#snippet tabWrapper(
	index: number,
	label: string,
	tabContent: Snippet,
	hideOnMobile: boolean = false
)}
	<input
		type="radio"
		class={['tab mb-2', { 'hidden md:inline-flex': hideOnMobile }]}
		name="game-tracker-panel-tabs-1"
		value={`game-tracker-panel-tab-${index}`}
		aria-label={label}
		checked={index === 0}
		onclick={() => {
			subviewModel.selectedSubviewIndex = index;
		}}
	/>
	<div class="tab-content">
		{@render tabContent()}
	</div>
{/snippet}

{#snippet hintsTab()}
	<GameTrackerPanelTableSubview
		subviewTitle={subviewModel.subviews[subviewModel.selectedSubviewIndex].subviewTitle}
		badges={hintsBadges}
		trackerWidget={hintTrackerTable}
	></GameTrackerPanelTableSubview>
{/snippet}

{#snippet checksTab()}
	<GameTrackerPanelTableSubview
		subviewTitle={subviewModel.subviews[subviewModel.selectedSubviewIndex].subviewTitle}
		badges={checksBadges}
		trackerWidget={checkTrackerTable}
	></GameTrackerPanelTableSubview>
{/snippet}

{#snippet sudokuTab()}
	<GameTrackerPanelGameSubview
		subviewTitle={subviewModel.subviews[subviewModel.selectedSubviewIndex].subviewTitle}
		badges={newBadge}
		trackerWidget={sudokuGame}
	></GameTrackerPanelGameSubview>
{/snippet}

{#snippet minesweeperTab()}
	<GameTrackerPanelGameSubview
		subviewTitle={subviewModel.subviews[subviewModel.selectedSubviewIndex].subviewTitle}
		badges={newBadge}
		trackerWidget={minesweeperGame}
	></GameTrackerPanelGameSubview>
{/snippet}

<div class={['flex h-256 w-full flex-col gap-4 overflow-hidden max-lg:max-h-256 lg:h-full']}>
	<h2
		class={[
			'w-full items-center gap-2 text-fluid-base md:flex md:text-fluid-lg',
			'text-nowrap text-ellipsis'
		]}
	>
		Game Tracker - {activeConnection.gameName}
	</h2>
	<div class="tabs-box tabs h-full w-full overflow-y-hidden border-4 border-primary p-4 md:p-8">
		{#each subviewModel.subviews as tab, index (index)}
			{@render tabWrapper(index, tab.tabLabel, tab.panelSnippet, tab.hideOnMobile)}
		{/each}
	</div>
</div>
