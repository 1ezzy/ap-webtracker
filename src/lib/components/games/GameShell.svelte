<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		gameGridDimensions,
		gameActive,
		gameStartScreen,
		gameBoard,
		gameStartSidePanel,
		gameBoardSidePanel,
		gameEndScreen,
		showGameEndScreen,
		gameErrors,
		gameWon,
		preventCursor
	}: {
		gameGridDimensions: (number | undefined)[];
		gameActive: boolean;
		gameStartScreen: Snippet;
		gameBoard: Snippet;
		gameStartSidePanel: Snippet;
		gameBoardSidePanel: Snippet;
		gameEndScreen?: Snippet;
		showGameEndScreen?: boolean;
		gameErrors?: boolean;
		gameWon?: boolean;
		preventCursor?: boolean;
	} = $props();

	let [rows, cols] = $derived(gameGridDimensions);
	let gameBoardRatio = $derived(rows && cols ? cols / rows : 1);

	let gameShellGridCols = $derived(
		`minmax(0, calc((100cqh - 8px) * ${gameBoardRatio} + 8px)) minmax(max-content, 1fr)`
	);
</script>

<div class={['@container-size h-full min-h-0 w-full', { 'pointer-events-none': preventCursor }]}>
	<div
		class={[
			'h-full w-full items-center justify-items-center gap-8',
			'grid grid-cols-1 grid-rows-[minmax(0,1fr)_auto]',
			'2xl:grid-cols-(--game-shell-cols) 2xl:grid-rows-1'
		]}
		style:--game-shell-cols={gameShellGridCols}
	>
		<div
			class={['@container-size grid h-full w-full place-items-center', '2xl:@container 2xl:h-fit']}
		>
			<div
				class={[
					'relative h-fit w-fit',
					'rounded-md border-4 bg-taupe-100',
					{ 'border-primary': !gameErrors && !gameWon },
					{ 'border-error': gameErrors },
					{ 'border-success': gameWon }
				]}
			>
				<div
					style:width={`min(100cqw - 8px, (100cqh - 8px) * ${gameBoardRatio})`}
					style:height={`min(100cqh - 8px, (100cqw - 8px) / ${gameBoardRatio})`}
				>
					{#if !gameActive}
						{@render gameStartScreen()}
					{:else if gameEndScreen && showGameEndScreen}
						{@render gameEndScreen()}
					{:else}
						{@render gameBoard()}
					{/if}
				</div>
			</div>
		</div>
		<div
			class={[
				'h-full w-full p-4',
				'flex items-center justify-center',
				'rounded-md border-4',
				{ 'border-taupe-100': !gameErrors && !gameWon },
				{ 'border-error': gameErrors },
				{ 'border-success': gameWon }
			]}
		>
			<div
				class={['h-fit w-fit gap-16', 'flex flex-row items-center justify-center', '2xl:flex-col']}
			>
				{#if !gameActive}
					{@render gameStartSidePanel()}
				{:else}
					{@render gameBoardSidePanel()}
				{/if}
			</div>
		</div>
	</div>
</div>
