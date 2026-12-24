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

<div class="flex h-full w-full flex-col gap-8 2xl:flex-row">
	<div
		class={[
			'relative flex h-full w-fit rounded-md border-4 bg-white max-2xl:mx-auto',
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
		class={[
			'h-full w-full',
			'flex flex-row items-center justify-center',
			'max-2xl:h-fit 2xl:flex-col 2xl:justify-start',
			'gap-8 px-4 '
		]}
	>
		{#if !gameActive}
			{@render gameStartSidePanel()}
		{:else}
			{@render gameBoardSidePanel()}
		{/if}
	</div>
</div>
