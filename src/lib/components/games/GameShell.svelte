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

	let boardWrapperWidth = $state<number>();
	let boardWrapperHeight = $state<number>();

	let boardWrapperContainerWidth = $state<number>();
	let boardWrapperContainerHeight = $state<number>();
</script>

{boardWrapperHeight}
<div
	class={[
		'h-full w-full gap-8 contain-size',
		'grid grid-cols-1 grid-rows-(--game-shell-wrapper-mobile-rows)',
		'2xl:grid-cols-(--game-shell-wrapper-desktop-cols) 2xl:grid-rows-1'
	]}
	style:--game-shell-wrapper-desktop-cols="1fr auto"
	style:--game-shell-wrapper-mobile-rows="1fr auto"
>
	<div
		class="grid h-fit w-fit items-center"
		style:min-width={`min(100%, max(${boardWrapperWidth}px, 100%))`}
		style:min-height={`min(100%, max(${boardWrapperHeight}px, 100%))`}
		bind:clientWidth={boardWrapperContainerWidth}
		bind:clientHeight={boardWrapperContainerHeight}
	>
		<div
			class={[
				'relative',
				'rounded-md border-4 bg-white',
				{ 'border-primary': !gameErrors },
				{ 'border-error': gameErrors }
			]}
			style={rows && cols ? `aspect-ratio:${cols}/${rows}` : 'aspect-ratio:1/1'}
			bind:clientWidth={boardWrapperWidth}
			bind:clientHeight={boardWrapperHeight}
			style:max-width={`${boardWrapperContainerWidth}px`}
			style:max-height={`${boardWrapperContainerHeight}px`}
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
