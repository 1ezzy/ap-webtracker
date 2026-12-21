<script lang="ts">
	import type { Snippet } from 'svelte';
	import Search from '@lucide/svelte/icons/search';

	let {
		badges,
		subviewTitle,
		trackerWidget
	}: {
		badges?: Snippet;
		subviewTitle: string;
		trackerWidget: Snippet<[searchString?: string | undefined]>;
	} = $props();

	let searchString = $state<string | undefined>();
</script>

<div
	class="grid h-full grid-rows-[min-content_min-content_minmax(0,1fr)] gap-4 overflow-x-hidden md:gap-2 2xl:gap-4"
>
	<div class="flex flex-col items-start gap-4 md:flex-row md:items-center 2xl:gap-8">
		<h2 class="text-fluid-3xl leading-tight">
			Game {subviewTitle}
		</h2>
		{#if badges}
			<div
				class="flex flex-col items-start gap-4 md:mt-2 md:flex-row md:items-center md:gap-2 2xl:gap-4"
			>
				{@render badges()}
			</div>
		{/if}
	</div>
	<div class="flex flex-row items-center gap-4 2xl:gap-8">
		<label class="input w-full md:w-1/3">
			<Search width="16" height="16" class="text-base-content/20"></Search>
			<input
				type="search"
				required
				placeholder={`Search ${subviewTitle.toLowerCase()}`}
				bind:value={searchString}
			/>
		</label>
	</div>
	{@render trackerWidget(searchString)}
</div>
