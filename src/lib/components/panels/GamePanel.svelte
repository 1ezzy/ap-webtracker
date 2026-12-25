<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		badges,
		subviewTitle,
		gameWidget
	}: {
		badges?: Snippet;
		subviewTitle: string;
		gameWidget: Snippet;
	} = $props();
</script>

<div class="flex h-full w-full flex-col gap-4 contain-size md:gap-2 2xl:gap-4">
	<div class="flex flex-col items-start gap-4 md:flex-row md:items-center">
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
	{@render gameWidget()}
</div>
