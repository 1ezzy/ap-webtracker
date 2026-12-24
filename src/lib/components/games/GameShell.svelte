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

<div class="flex h-full w-full flex-col gap-4 2xl:flex-row 2xl:gap-8">
	<div
		class={[
			'relative m-auto flex h-full max-h-fit w-full max-w-fit rounded-md border-4 bg-white',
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
