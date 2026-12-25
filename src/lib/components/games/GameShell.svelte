<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		gameGridDimensions,
		gameActive,
		gameStartScreen,
		gameBoard,
		gameStartSidePanel,
		gameBoardSidePanel,
		gameErrors
	}: {
		gameGridDimensions: (number | undefined)[];
		gameActive: boolean;
		gameStartScreen: Snippet;
		gameBoard: Snippet;
		gameStartSidePanel: Snippet;
		gameBoardSidePanel: Snippet;
		gameErrors?: boolean;
	} = $props();

	let [rows, cols] = $derived(gameGridDimensions);
</script>

<div class="flex h-full w-full flex-col gap-8 2xl:flex-row" style="container-type: size;">
	<div class={['h-full w-full']}>
		<div
			class={[
				'relative max-h-full max-w-full',
				'flex items-center justify-center',
				'rounded-md border-4 bg-white',
				{ 'border-primary': !gameErrors },
				{ 'border-error': gameErrors }
			]}
			style={rows && cols ? `aspect-ratio:${cols}/${rows}` : 'aspect-ratio:1/1'}
		>
			<div class={['flex h-full w-full']}>
				{#if !gameActive}
					{@render gameStartScreen()}
				{:else}
					{@render gameBoard()}
				{/if}
			</div>
		</div>
	</div>
	<div
		class={[
			'h-full flex-1',
			'flex items-center justify-center',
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
