<script lang="ts">
	import type { HashiGame } from '$lib/games/hashi-game.svelte';

	let {
		i,
		j,
		hashi,
		cellValue = $bindable(),
		cellActive,
		handleCellClicked
	}: {
		i: number;
		j: number;
		hashi: HashiGame;
		cellValue: string;
		cellActive: boolean;
		handleCellClicked: (event: MouseEvent) => void;
	} = $props();

	let boardComponentColor = $derived(`var(--${hashi.activeBoardColor})`);
</script>

{#snippet cellBridgeGaps(i: number, j: number)}
	{#each hashi.checkCellNeighbors(i, j) as cellNeighbor, index (index)}
		{#if cellNeighbor && cellNeighbor > 0}
			{#if index === 0}
				{#if cellNeighbor === 1}
					<div
						class={['col-start-2 row-start-1', 'flex h-full w-1']}
						style:background-color={boardComponentColor}
					></div>
				{:else if cellNeighbor === 2}
					<div
						class={[
							'col-start-2 row-start-1',
							'flex h-[calc(100%+2px)] w-full',
							'items-center justify-center gap-2'
						]}
					>
						<div class="flex h-full w-1" style:background-color={boardComponentColor}></div>
						<div class="flex h-full w-1" style:background-color={boardComponentColor}></div>
					</div>
				{/if}
			{:else if index === 1}
				{#if cellNeighbor === 1}
					<div
						class={['col-start-2 row-start-3', 'flex h-full w-1']}
						style:background-color={boardComponentColor}
					></div>{:else if cellNeighbor === 2}
					<div
						class={[
							'col-start-2 row-start-3',
							'flex h-[calc(100%+2px)] w-full',
							'items-center justify-center gap-2'
						]}
					>
						<div class="flex h-full w-1" style:background-color={boardComponentColor}></div>
						<div class="flex h-full w-1" style:background-color={boardComponentColor}></div>
					</div>
				{/if}
			{:else if index === 2}
				{#if cellNeighbor === 1}
					<div
						class={['col-start-1 row-start-2', 'flex h-1 w-full']}
						style:background-color={boardComponentColor}
					></div>
				{:else if cellNeighbor === 2}
					<div
						class={[
							'col-start-1 row-start-2',
							'flex h-full w-[calc(100%+2px)] flex-col',
							'items-center justify-center gap-2'
						]}
					>
						<div class="flex h-1 w-full" style:background-color={boardComponentColor}></div>
						<div class="flex h-1 w-full" style:background-color={boardComponentColor}></div>
					</div>
				{/if}
			{:else if index === 3}
				{#if cellNeighbor === 1}
					<div
						class={['col-start-3 row-start-2', 'flex h-1 w-full']}
						style:background-color={boardComponentColor}
					></div>
				{:else if cellNeighbor === 2}
					<div
						class={[
							'col-start-3 row-start-2',
							'flex h-full w-[calc(100%+2px)] flex-col',
							'items-center justify-center gap-2'
						]}
					>
						<div class="flex h-1 w-full" style:background-color={boardComponentColor}></div>
						<div class="flex h-1 w-full" style:background-color={boardComponentColor}></div>
					</div>
				{/if}
			{/if}
		{/if}
	{/each}
{/snippet}

<div class={['aspect-square h-full w-full', 'flex items-center justify-center']}>
	{#if cellValue && !isNaN(Number(cellValue)) && Number(cellValue) !== 0}
		<div
			class={[
				'grid grid-cols-[1fr_3fr_1fr] grid-rows-[1fr_3fr_1fr]',
				'items-center justify-items-center',
				'h-full w-full'
			]}
		>
			<button
				class={[
					'col-start-2 row-start-2 aspect-square h-full w-full p-4',
					'z-1 flex items-center justify-center',
					'cursor-pointer rounded-full border-4'
				]}
				style:border-color={cellActive ? 'var(--color-success)' : boardComponentColor}
				style:color={cellActive ? 'var(--color-success)' : boardComponentColor}
				onclick={(event) => {
					handleCellClicked(event);
				}}
			>
				{cellValue}
			</button>
			{@render cellBridgeGaps(i, j)}
		</div>
	{:else}
		{#if cellValue === '|'}
			<div class="flex h-full w-1" style:background-color={boardComponentColor}></div>
		{:else if cellValue === '$'}
			<div class="flex h-full w-full items-center justify-center gap-2">
				<div class="flex h-full w-1" style:background-color={boardComponentColor}></div>
				<div class="flex h-full w-1" style:background-color={boardComponentColor}></div>
			</div>
		{:else if cellValue === '-'}
			<div class="flex h-1 w-full" style:background-color={boardComponentColor}></div>
		{:else if cellValue === '='}
			<div class="flex h-full w-full flex-col items-center justify-center gap-2">
				<div class="flex h-1 w-full" style:background-color={boardComponentColor}></div>
				<div class="flex h-1 w-full" style:background-color={boardComponentColor}></div>
			</div>
		{:else}
			<div class="status bg-white"></div>
		{/if}
	{/if}
</div>
