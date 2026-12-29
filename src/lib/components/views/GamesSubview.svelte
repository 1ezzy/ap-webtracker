<script lang="ts">
	import { connectionManager } from '$lib/clients/connection-manager.svelte';
	import Minesweeper from '$lib/components/games/minesweeper/Minesweeper.svelte';
	import Sudoku from '$lib/components/games/sudoku/Sudoku.svelte';
	import Hashi from '$lib/components/games/hashi/Hashi.svelte';
	import ChessPuzzle from '$lib/components/games/chess-puzzle/ChessPuzzle.svelte';
	import TabWrapper from '$lib/components/misc/TabWrapper.svelte';
	import GamePanel from '$lib/components/panels/GamePanel.svelte';
	import type { SubviewlModel } from '$lib/types/subview.types';
	import { viewConfigurationStore } from '$lib/stores/view-configuration-store.svelte';
	import { Player } from 'archipelago.js';

	let subviewModel = $state<SubviewlModel>({
		subviews: [
			{ tabLabel: 'Sudoku', subviewTitle: 'Hintdoku', subviewTabSnippet: sudokuTab },
			{
				tabLabel: 'Minesweeper',
				subviewTitle: 'Hintsweeper',
				subviewTabSnippet: minesweeperTab
			},
			{
				tabLabel: 'Hashi',
				subviewTitle: 'Hintshi',
				subviewTabSnippet: hashiTab
			},
			{
				tabLabel: 'Chess Puzzles',
				subviewTitle: 'Hintmate',
				subviewTabSnippet: chessPuzzleTab
			}
		],
		selectedSubviewIndex: 0
	});

	let connectedPlayers = $derived(connectionManager.connectedPlayers);
	let activeSlotSelectDropdownEl = $state<HTMLDetailsElement>();

	let viewConfiguration = viewConfigurationStore;
	let activeConnectionIndex = $derived(viewConfiguration.activeConnectionIndex);
</script>

<svelte:window
	onclick={() => {
		activeSlotSelectDropdownEl?.removeAttribute('open');
	}}
/>

{#snippet activeSlotSelectDropdown()}
	<fieldset class="absolute top-18 right-8 fieldset justify-items-end">
		<legend class="fieldset-legend text-nowrap">Select Slot for Games</legend>
		<details class="dropdown dropdown-end dropdown-bottom" bind:this={activeSlotSelectDropdownEl}>
			<summary
				class="btn w-fit border-base-300 bg-base-100"
				onclick={(event) => {
					event.stopPropagation();
					event.preventDefault();
					if (activeSlotSelectDropdownEl?.hasAttribute('open')) {
						activeSlotSelectDropdownEl.removeAttribute('open');
					} else {
						activeSlotSelectDropdownEl?.setAttribute('open', '');
					}
				}}
			>
				{connectedPlayers[activeConnectionIndex]?.name}
			</summary>
			<ul
				class={[
					'dropdown-content menu flex w-64 flex-col gap-2',
					'rounded-md border border-base-300 bg-base-100 shadow-sm'
				]}
			>
				{#each connectedPlayers as player, index (player?.slot)}
					{@render activeSlotSelectDropdownListElement(player, index)}
				{/each}
			</ul>
		</details>
	</fieldset>
{/snippet}

{#snippet activeSlotSelectDropdownListElement(player: Player | undefined, index: number)}
	<li class="p-1" value={player?.slot}>
		<button
			class={['btn btn-sm', { 'text-success': activeConnectionIndex === index }]}
			onclick={() => {
				if (activeConnectionIndex === index) {
					viewConfiguration.activeConnectionIndex = 0;
				} else {
					viewConfiguration.activeConnectionIndex = index;
				}

				activeSlotSelectDropdownEl?.removeAttribute('open');
			}}
		>
			{player?.name}
		</button>
	</li>
{/snippet}

{#snippet sudokuGame()}
	<Sudoku></Sudoku>
{/snippet}

{#snippet minesweeperGame()}
	<Minesweeper></Minesweeper>
{/snippet}

{#snippet hashiGame()}
	<Hashi></Hashi>
{/snippet}

{#snippet chessPuzzleGame()}
	<ChessPuzzle></ChessPuzzle>
{/snippet}

{#snippet newBadge()}
	<div class="badge badge-md badge-success md:badge-lg">New!</div>
{/snippet}

{#snippet sudokuTab()}
	<GamePanel
		subviewTitle={subviewModel.subviews[subviewModel.selectedSubviewIndex].subviewTitle}
		gameWidget={sudokuGame}
	></GamePanel>
{/snippet}

{#snippet minesweeperTab()}
	<GamePanel
		subviewTitle={subviewModel.subviews[subviewModel.selectedSubviewIndex].subviewTitle}
		gameWidget={minesweeperGame}
	></GamePanel>
{/snippet}

{#snippet hashiTab()}
	<GamePanel
		subviewTitle={subviewModel.subviews[subviewModel.selectedSubviewIndex].subviewTitle}
		gameWidget={hashiGame}
		badges={newBadge}
	></GamePanel>
{/snippet}

{#snippet chessPuzzleTab()}
	<GamePanel
		subviewTitle={subviewModel.subviews[subviewModel.selectedSubviewIndex].subviewTitle}
		gameWidget={chessPuzzleGame}
		badges={newBadge}
	></GamePanel>
{/snippet}

<div
	class={['relative flex h-full w-full flex-col gap-4 overflow-hidden']}
	style:view-transition-name="games-subview"
>
	<h2 class={['w-full gap-2 text-fluid-xl', 'text-nowrap text-ellipsis']}>
		AP Webtracker Hint Games
	</h2>

	{@render activeSlotSelectDropdown()}
	<div class="tabs-box tabs h-full w-full overflow-y-hidden border-4 border-primary p-4 md:p-8">
		{#each subviewModel.subviews as tab, index (index)}
			<TabWrapper
				{index}
				bind:subviewModel
				tabLabel={tab.tabLabel}
				tabContent={tab.subviewTabSnippet}
			></TabWrapper>
		{/each}
	</div>
</div>
