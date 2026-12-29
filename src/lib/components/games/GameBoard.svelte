<script lang="ts">
	import type { Snippet } from 'svelte';
	import GridOverlay from '$lib/components/games/GridOverlay.svelte';

	let {
		rows,
		cols,
		children,
		gameGridColor,
		gameGridOffsetColor
	}: {
		rows: number | undefined;
		cols: number | undefined;
		children: Snippet;
		gameGridColor: string;
		gameGridOffsetColor?: string;
	} = $props();
</script>

<GridOverlay {rows} {cols} {gameGridColor} {gameGridOffsetColor}></GridOverlay>
<div
	class={[
		'grid grid-cols-(--gridCols) grid-rows-(--gridRows)',
		'border-2 border-transparent',
		'h-full min-h-0 w-full min-w-0'
	]}
	style:--gridRows={`repeat(${rows},minmax(0, 1fr))`}
	style:--gridCols={`repeat(${cols},minmax(0, 1fr))`}
>
	{@render children()}
</div>
