<script lang="ts">
	import Minesweeper from '$lib/components/games/minesweeper/Minesweeper.svelte';
	import Sudoku from '$lib/components/games/sudoku/Sudoku.svelte';
	import Hashi from '$lib/components/games/hashi/Hashi.svelte';
	import TabWrapper from '$lib/components/misc/TabWrapper.svelte';
	import GamePanel from '$lib/components/panels/GamePanel.svelte';
	import type { SubviewlModel } from '$lib/types/subview.types';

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
			}
		],
		selectedSubviewIndex: 0
	});
</script>

{#snippet sudokuGame()}
	<Sudoku></Sudoku>
{/snippet}

{#snippet minesweeperGame()}
	<Minesweeper></Minesweeper>
{/snippet}

{#snippet hashiGame()}
	<Hashi></Hashi>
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

<div
	class={['flex h-full w-full flex-col gap-4 overflow-hidden']}
	style:view-transition-name="games-subview"
>
	<h2 class={['w-full gap-2 text-fluid-xl', 'text-nowrap text-ellipsis']}>
		AP Webtracker Hint Games
	</h2>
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
