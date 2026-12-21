<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		badges,
		subviewTitle,
		trackerWidget
	}: {
		badges?: Snippet;
		subviewTitle: string;
		trackerWidget: Snippet<[subviewTitle: string, searchString?: string | undefined]>;
	} = $props();

	let searchString = $state<string>('');
</script>

<div
	class="grid h-full grid-rows-[min-content_minmax(0,1fr)] gap-4 overflow-x-hidden md:gap-2 2xl:gap-4"
>
	<div class="flex flex-col items-start gap-4 md:flex-row md:items-center 2xl:gap-8">
		<h2 class="text-fluid-3xl leading-tight">
			{subviewTitle}
		</h2>
		{#if badges}
			<div
				class="flex flex-col items-start gap-4 md:mt-2 md:flex-row md:items-center md:gap-2 2xl:gap-4"
			>
				{@render badges()}
			</div>
		{/if}
	</div>
	{@render trackerWidget(searchString, subviewTitle)}
</div>
