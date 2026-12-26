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

	let boardWrapperWidth = $state();
	let boardWrapperHeight = $state();
</script>

{boardWrapperHeight}
<div
	class={[
		'h-full w-full gap-8 contain-size',
		'grid grid-cols-1 grid-rows-[auto_1fr]',
		'2xl:grid-cols-[1fr_auto] 2xl:grid-rows-1',
		'items-center justify-items-center'
	]}
>
	<div
		class="h-full w-full"
		style:max-width={`${boardWrapperWidth}px`}
		style:max-height={`${boardWrapperHeight}px`}
	>
		<div
			class={[
				'relative max-h-full max-w-full',
				'rounded-md border-4 bg-white',
				{ 'border-primary': !gameErrors },
				{ 'border-error': gameErrors }
			]}
			style={rows && cols ? `aspect-ratio:${cols}/${rows}` : 'aspect-ratio:1/1'}
			bind:offsetWidth={boardWrapperWidth}
			bind:offsetHeight={boardWrapperHeight}
		>
			{#if !gameActive}
				{@render gameStartScreen()}
			{:else}
				{@render gameBoard()}
			{/if}
		</div>
	</div>
	<div
		class={[
			'h-full w-full p-4',
			'flex items-center justify-center',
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
