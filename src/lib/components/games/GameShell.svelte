<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		gameActive,
		gameStartScreen,
		gameBoard,
		gameStartSidePanel,
		gameBoardSidePanel,
		gameErrors
	}: {
		gameActive: boolean;
		gameStartScreen: Snippet;
		gameBoard: Snippet;
		gameStartSidePanel: Snippet;
		gameBoardSidePanel: Snippet;
		gameErrors?: boolean;
	} = $props();
</script>

<div
	class="grid w-full grid-cols-1 grid-rows-[auto_min-content] gap-4 2xl:h-full 2xl:grid-cols-[auto_1fr] 2xl:grid-rows-1 2xl:gap-8"
>
	<div
		class={[
			'relative m-auto h-full min-h-0 rounded-md border-4 bg-white 2xl:max-h-full',
			{ 'border-primary': !gameErrors },
			{ 'border-error': gameErrors }
		]}
	>
		{#if !gameActive}
			{@render gameStartScreen()}
		{:else}
			{@render gameBoard()}
		{/if}
	</div>

	<div
		class="flex h-full flex-row items-center justify-center gap-8 px-4 max-2xl:min-h-40 2xl:w-full 2xl:flex-col 2xl:justify-start"
	>
		{#if !gameActive}
			{@render gameStartSidePanel()}
		{:else}
			{@render gameBoardSidePanel()}
		{/if}
	</div>
</div>
