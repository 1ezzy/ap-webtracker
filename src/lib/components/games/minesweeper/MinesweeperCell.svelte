<script lang="ts">
	import Bomb from '@lucide/svelte/icons/bomb';
	import type {
		GameCell,
		MinesweeperGame
	} from '$lib/components/games/minesweeper/minesweeper-game.svelte';

	let {
		minesweeper,
		cell,
		row,
		col
	}: { minesweeper: MinesweeperGame; cell: GameCell; row: number; col: number } = $props();

	let tileRevealed = $derived(cell.revealed);
</script>

<button class={['flex aspect-square h-full w-full p-1', 'cursor-pointer']}>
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
				return false;
			}
		}}
	>
		<input
			type="checkbox"
			bind:checked={tileRevealed}
			onclick={(event) => {
				if (!tileRevealed) {
					minesweeper.revealCell(row, col);
				} else {
					event.preventDefault();
				}
			}}
		/>
		<div class="swap-on aspect-square min-h-6 min-w-6 text-black">
			{#if cell.isMine}
				<Bomb></Bomb>
			{:else if cell.adjacentMines > 0}
				<span>{cell.adjacentMines}</span>
			{/if}
		</div>
		<div class="swap-off aspect-square h-fit w-full"></div>
	</label>
</button>
