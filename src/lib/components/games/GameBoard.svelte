<script lang="ts">
	import type { Snippet } from 'svelte';
	import GridOverlay from '$lib/components/games/GridOverlay.svelte';

	let {
		rows,
		cols,
		children
	}: { rows: number | undefined; cols: number | undefined; children: Snippet } = $props();
</script>

<GridOverlay {rows} {cols}></GridOverlay>
<div
	class={[
		'grid h-full w-full grid-cols-(--gridCols) grid-rows-(--gridRows)',
		'border-2 border-transparent'
	]}
	style:--gridRows={`repeat(${rows},minmax(0, 1fr))`}
	style:--gridCols={`repeat(${cols},minmax(0, 1fr))`}
>
	{@render children()}
</div>
