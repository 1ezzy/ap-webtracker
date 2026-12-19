<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		badges,
		subviewTitle,
		trackerTable
	}: {
		badges: Snippet;
		subviewTitle: string;
		trackerTable: Snippet;
	} = $props();
</script>

<div class="grid h-full grid-rows-[min-content_minmax(0,1fr)] gap-2 overflow-x-hidden 2xl:gap-4">
	<div class="flex flex-col items-start gap-4 md:flex-row md:items-center 2xl:gap-8">
		<h2 class="text-fluid-3xl leading-tight">
			Game {subviewTitle}
		</h2>
		<div
			class="mt-2 flex flex-col items-start gap-4 md:flex-row md:items-center md:gap-2 2xl:gap-4"
		>
			{@render badges()}
		</div>
	</div>
	<!-- <div class="flex flex-row items-center gap-4 2xl:gap-8">
		<span class="flex input w-fit flex-row items-center gap-1 input-white">
			<Search class="icon-sm"></Search>
			<input class="" placeholder="Search..." />
		</span>
		<div class="flex flex-row items-center gap-2 2xl:gap-4">
		
			{@render tableFilters()}
		</div>
	</div> -->
	{@render trackerTable()}
</div>
