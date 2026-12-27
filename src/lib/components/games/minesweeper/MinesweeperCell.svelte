<script lang="ts">
	import Bomb from '@lucide/svelte/icons/bomb';
	import type {
		GameCell,
		MinesweeperGame
	} from '$lib/components/games/minesweeper/minesweeper-game.svelte';
	import FlagTriangleRight from '@lucide/svelte/icons/flag-triangle-right';

	let {
		minesweeper,
		cell = $bindable(),
		row,
		col
	}: { minesweeper: MinesweeperGame; cell: GameCell; row: number; col: number } = $props();

	let tileRevealed = $derived(cell.revealed);
	let isFlagged = $derived(cell.isFlagged);
</script>

<button class="flex aspect-square h-full w-full cursor-pointer p-1">
	<label
		class={[
			'h-full w-full',
			'inset-ring-4 inset-ring-white',
			'swap swap-rotate',
			{ 'bg-primary/70': !tileRevealed }
		]}
		oncontextmenu={(event) => {
			if (!tileRevealed) {
				event.preventDefault();

				cell.isFlagged = !isFlagged;

				return false;
			}
		}}
	>
		<input
			type="checkbox"
			bind:checked={tileRevealed}
			onclick={(event) => {
				if (!tileRevealed && !isFlagged) {
					minesweeper.revealCell(row, col);
				} else {
					event.preventDefault();
				}
			}}
		/>
		<div class="swap-on aspect-square text-black">
			{#if cell.isMine}
				<Bomb class={[minesweeper.bombColor]}></Bomb>
			{:else if cell.adjacentMines > 0}
				<span>{cell.adjacentMines}</span>
			{/if}
		</div>
		<div class="swap-off aspect-square text-primary-content">
			{#if isFlagged}
				<FlagTriangleRight class="h-full w-full"></FlagTriangleRight>
			{/if}
		</div>
	</label>
</button>
