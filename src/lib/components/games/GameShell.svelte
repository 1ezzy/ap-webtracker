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

<div class="flex h-full w-full flex-col gap-8 2xl:flex-row" style="container-type: size;">
	<div
		class={[
			'relative h-[min(100cqw,100cqh)] w-[min(100cqw,100cqh)] rounded-md border-4 bg-white',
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
			'h-fit',
			'flex items-center justify-center',
			'max-2xl:h-fit',
			'p-4',
			'rounded-md border-4',
			{ 'border-white': !gameErrors },
			{ 'border-error': gameErrors }
		]}
	>
		<div
			class={[
				'h-fit w-fit gap-16',
				'flex flex-row items-center justify-center',
				'max-2xl:h-fit 2xl:flex-col 2xl:justify-start'
			]}
		>
			{#if !gameActive}
				{@render gameStartSidePanel()}
			{:else}
				{@render gameBoardSidePanel()}
			{/if}
		</div>
	</div>
</div>
