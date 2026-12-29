<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		size,
		children
	}: {
		size: number | undefined;
		children: Snippet;
	} = $props();
</script>

<div
	class={[
		'grid grid-cols-(--gridCols) grid-rows-(--gridRows)',
		'border-2 border-transparent',
		'h-full min-h-0 w-full min-w-0'
	]}
	style:--gridRows={`repeat(${size},minmax(0, 1fr))`}
	style:--gridCols={`repeat(${size},minmax(0, 1fr))`}
>
	{@render children()}
</div>
