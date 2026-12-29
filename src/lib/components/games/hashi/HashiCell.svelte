<script lang="ts">
	import type { HashiGame } from '$lib/games/hashi-game.svelte';

	let { hashi, cellValue = $bindable() }: { hashi: HashiGame; cellValue: number } = $props();
</script>

<div class={['aspect-square h-full w-full', 'flex items-center justify-center', ' text-white']}>
	{#if cellValue}
		<button
			class={[
				'aspect-square h-1/2 w-1/2 p-4',
				'flex items-center justify-center',
				'cursor-pointer rounded-full border-4'
			]}
		>
			{cellValue}
		</button>
	{:else}
		<div class="status bg-white"></div>
	{/if}
</div>
