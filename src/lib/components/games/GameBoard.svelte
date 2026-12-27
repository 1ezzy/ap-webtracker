<script lang="ts">
	import type { Snippet } from 'svelte';
	import GridOverlay from '$lib/components/games/GridOverlay.svelte';

	let {
		rows,
		cols,
		children,
		gameGridOffsetColor
	}: {
		rows: number | undefined;
		cols: number | undefined;
		children: Snippet;
		gameGridOffsetColor?: string;
	} = $props();
</script>

<GridOverlay {rows} {cols} {gameGridOffsetColor}></GridOverlay>
<div
	class={[
		'grid grid-cols-(--gridCols) grid-rows-(--gridRows)',
		'border-2 border-transparent',
		'aspect-(--gridAspect) h-full w-full'
	]}
	style:--gridRows={`repeat(${rows},minmax(0, 1fr))`}
	style:--gridCols={`repeat(${cols},minmax(0, 1fr))`}
	style:--gridAspect={`${cols}/${rows}`}
>
	{@render children()}
</div>
