<script lang="ts">
	import { Item } from 'archipelago.js';
	import { connectionManager } from '$lib/clients/connection-manager.svelte';
	import logo from '$lib/assets/images/archipelago-logo.webp';
	import Trophy from '@lucide/svelte/icons/trophy';
	import Bomb from '@lucide/svelte/icons/bomb';
	import GameShell from '$lib/components/games/GameShell.svelte';
	import GameStartScreen from '$lib/components/games/GameStartScreen.svelte';
	import HintRewardSelectionModal from '$lib/components/games/HintRewardSelectionModal.svelte';
	import { MinesweeperGame } from '$lib/components/games/minesweeper/minesweeper-game.svelte';
	import { getUserContext } from '../../views/connected-view-context';

	let modal = $state<HTMLDialogElement | null>(null);

	const connectedViewConfiguration = $derived(getUserContext());
	let activeConnectionIndex = $derived(connectedViewConfiguration.activeConnectionIndex);
	let activeConnection = $derived(connectionManager.connections[activeConnectionIndex]);

	let minesweeper = $derived(new MinesweeperGame(activeConnection, modal));

	let checksRemaining = $derived(activeConnection.checksTotal - activeConnection.numChecksObtained);

	const getItemClassification = (option: Item): string => {
		if (option.progression) {
			return 'Progression Item';
		} else if (option.useful) {
			return 'Useful Item';
		} else if (option.trap) {
			return 'Trap';
		} else if (option.filler) {
			return 'Filler Item';
		}

		return 'Unknown Item';
	};

	const getItemClassificationTailwindClass = (option: Item): string => {
		if (option.progression) {
			return 'text-green-500';
		} else if (option.useful) {
			return 'text-yellow-500';
		} else if (option.trap) {
			return 'text-red-500';
		} else if (option.filler) {
			return 'text-black';
		}

		return 'text-black';
	};
</script>

{#snippet minesweeperStartScreen()}
	<GameStartScreen
		gameName="Minesweeper"
		difficulties={minesweeper.difficulties}
		bind:selectedDifficulty={minesweeper.selectedDifficulty}
		generateGame={() => {
			minesweeper.generateGame();
		}}
	></GameStartScreen>
{/snippet}

{#snippet minesweeperStartSidePanel()}
	<span class="text-center text-fluid-xl">Slot Information for {minesweeper.gameName}</span>
	<div class="flex flex-col gap-2 rounded-md bg-accent p-4 text-center text-accent-content">
		<span class="text-fluid-lg underline">{activeConnection.slotName}</span>
		<span class="text-fluid-base">{checksRemaining} checks remaining</span>
	</div>
{/snippet}

{#snippet minesweeperBoard()}
	<div
		class={[
			'grid h-full w-full grid-cols-(--gridCols) grid-rows-(--gridRows)',
			'items-center justify-items-center',
			'border-4 border-black'
		]}
		style:--gridRows={`repeat(${minesweeper.numRows},minmax(0, 1fr))`}
		style:--gridCols={`repeat(${minesweeper.numCols},minmax(0, 1fr))`}
	>
		{#each minesweeper.gameBoard as row, i (i)}
			{#each row as cell, j (j)}
				{let tileRevealed = $derived(cell.revealed)}
				<button
					class={[
						'flex aspect-square h-full items-center justify-center',
						'cursor-pointer border-zinc-400',
						{ 'border-b-4': i !== (minesweeper.numRows ?? 0) - 1 },
						{ 'border-r-4': j !== (minesweeper.numCols ?? 0) - 1 }
					]}
				>
					<label
						class={[
							'h-full w-full',
							'inset-ring-4 inset-ring-white',
							'swap swap-rotate',
							{ 'bg-primary/70': !tileRevealed }
						]}
						oncontextmenu={(event) => {
							if (!tileRevealed) {
								event.preventDefault();
								return false;
							}
						}}
					>
						<input
							type="checkbox"
							bind:checked={tileRevealed}
							onclick={(event) => {
								if (!tileRevealed) {
									minesweeper.revealCell(i, j);
								} else {
									event.preventDefault();
								}
							}}
						/>
						<div class="swap-on">
							{#if cell.isMine}
								<Bomb class="text-primary-content"></Bomb>
							{:else if cell.adjacentMines > 0}
								<span class="text-primary-content">{cell.adjacentMines}</span>
							{/if}
						</div>
						<div class="swap-off"></div>
					</label>
				</button>
			{/each}
		{/each}
	</div>
{/snippet}

{#snippet minesweeperActiveSidePanel()}
	<div class="flex flex-col items-center gap-2">
		<span class="text-center text-fluid-xl">
			{minesweeper.selectedDifficulty?.label} Minesweeper
		</span>
		<span class="flex w-fit gap-1 text-center text-fluid-base">
			{minesweeper.gameTimerFormatted[0].toString().padStart(2, '0')}
			<span class="animate-pulse">:</span>
			{minesweeper.gameTimerFormatted[1].toString().padStart(2, '0')}
			<span class="animate-pulse">:</span>
			{minesweeper.gameTimerFormatted[2].toString().padStart(2, '0')}
		</span>
	</div>
	<div class="my-auto flex flex-col gap-4 text-center">
		{#if minesweeper.isActive}
			<button
				class="btn btn-accent btn-lg"
				onclick={() => {
					minesweeper.forefitGame();
				}}
			>
				Start New Puzzle
			</button>
		{/if}
	</div>
{/snippet}

{#snippet hintRewardSelections()}
	{#if minesweeper.hintRewardOptions && minesweeper.hintRewardOptions.length > 3}
		{let hintRewardOptionsBonusOption = $derived(minesweeper.hintRewardOptions[3])}
		<div role="alert" class="mb-2 alert alert-success">
			<Trophy></Trophy>
			<span>
				Bonus Hint: {hintRewardOptionsBonusOption?.name} for {hintRewardOptionsBonusOption?.receiver}
			</span>
		</div>
	{/if}
	<div
		class={['grid grid-cols-(--reward-cols) flex-row justify-items-center gap-8']}
		style:--reward-cols={`repeat(${Math.min(3, minesweeper.hintRewardOptions?.length ?? 0)},minmax(0, 1fr))`}
	>
		{#each minesweeper.hintRewardOptions?.slice(0, 3) as option, index (index)}
			{@render hoverRewardCard(option, index)}
		{/each}
	</div>
{/snippet}

{#snippet hoverRewardCard(item: Item | undefined, index: number)}
	{#if item}
		<!-- svelte-ignore a11y_click_events_have_key_events -->

		<div
			class="hover-3d"
			role="button"
			tabindex={1}
			onclick={() => {
				minesweeper.hintRewardSelectionIndex = index;
			}}
		>
			<div
				class={[
					'h-80 w-60 p-4',
					'grid grid-rows-3 justify-items-center gap-8',
					'rounded-md border-4 border-white bg-white/70',
					'ring-offset-2 ring-offset-base-100',
					{ 'ring-4 ring-success ': minesweeper.hintRewardSelectionIndex === index }
				]}
			>
				<div class="flex h-fit w-full items-start justify-center rounded-md bg-black/80 p-2">
					<span class="line-clamp-2 text-center text-fluid-sm wrap-break-word">{item.name}</span>
				</div>
				<div class="h-full max-h-full self-center">
					<img class="aspect-square h-full" src={logo} alt="Archipelago Logo" />
				</div>

				<div
					class="flex h-fit w-full items-center justify-center self-end rounded-md bg-white/80 p-2"
				>
					{#if minesweeper.selectedDifficulty?.value === 'hard' || minesweeper.selectedDifficulty?.value === 'expert'}
						<span class={['text-center text-fluid-xs', getItemClassificationTailwindClass(item)]}>
							{getItemClassification(item)}
						</span>
					{:else}
						<span class="text-center text-fluid-xs text-black"> Unknown item type </span>
					{/if}
				</div>
			</div>
			<div></div>
			<div></div>
			<div></div>
			<div></div>
			<div></div>
			<div></div>
			<div></div>
			<div></div>
		</div>
	{/if}
{/snippet}

<HintRewardSelectionModal
	bind:modal
	{activeConnection}
	hintRewardOptions={minesweeper.hintRewardOptions}
	hintRewardSelectionIndex={minesweeper.hintRewardSelectionIndex}
	gameDifficulty={minesweeper.selectedDifficulty?.label}
	rewardSelectionSnippet={hintRewardSelections}
	clearGameState={() => {
		minesweeper.clearGameState();
	}}
></HintRewardSelectionModal>
<GameShell
	gameActive={minesweeper.isActive}
	gameStartScreen={minesweeperStartScreen}
	gameBoard={minesweeperBoard}
	gameStartSidePanel={minesweeperStartSidePanel}
	gameBoardSidePanel={minesweeperActiveSidePanel}
></GameShell>
