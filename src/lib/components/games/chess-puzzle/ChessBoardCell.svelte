<script lang="ts">
	import type { ChessPuzzleGame } from '$lib/games/chess-puzzle-game.svelte';

	let {
		i,
		j,
		chessPuzzle
	}: {
		i: number;
		j: number;
		chessPuzzle: ChessPuzzleGame;
	} = $props();
</script>

<div class={['aspect-square h-full w-full', 'flex items-center justify-center']}></div>
