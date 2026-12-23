<script lang="ts">
	import type { GameDifficulty } from '$lib/types/difficulty.type';
	import GameStartPanel from '$lib/components/games/GameStartPanel.svelte';
	import type { Snippet } from 'svelte';

	let {
		gameActive,
		gameName,
		difficulties,
		selectedDifficulty = $bindable(),
		gameErrors,
		gameBoard,
		gameStartPanel,
		gameBoardPanel,
		generateGame
	}: {
		gameActive: boolean;
		gameName: string;
		difficulties: GameDifficulty[] | undefined;
		selectedDifficulty: GameDifficulty | undefined;
		gameErrors: boolean;
		gameBoard: Snippet;
		gameStartPanel: Snippet;
		gameBoardPanel: Snippet;
		generateGame: () => void;
	} = $props();
</script>

<div
	class="grid w-full grid-cols-1 grid-rows-[1fr_auto] gap-4 2xl:h-full 2xl:grid-cols-[auto_1fr] 2xl:grid-rows-1 2xl:gap-8"
>
	<div
		class={[
			'm-auto aspect-square h-full min-h-0 rounded-md border-4 bg-white 2xl:max-h-full',
			{ 'border-primary': !gameErrors },
			{ 'border-error': gameErrors }
		]}
	>
		{#if !gameActive}
			<GameStartPanel {gameName} {difficulties} bind:selectedDifficulty {generateGame}
			></GameStartPanel>
		{:else}
			{@render gameBoard()}
		{/if}
	</div>

	<div
		class="flex h-full flex-row items-center justify-center gap-8 px-4 max-2xl:min-h-40 2xl:w-full 2xl:flex-col 2xl:justify-start"
	>
		{#if !gameActive}
			{@render gameStartPanel()}
		{:else}
			{@render gameBoardPanel()}
		{/if}
	</div>
</div>
