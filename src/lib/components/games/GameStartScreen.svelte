<script lang="ts">
	import type { GameDifficulty } from '$lib/types/difficulty.type';

	let {
		gameName,
		difficulties,
		selectedDifficulty = $bindable(),
		generateGame
	}: {
		gameName: string;
		difficulties: GameDifficulty[] | undefined;
		selectedDifficulty: GameDifficulty | undefined;
		generateGame: () => void;
	} = $props();
</script>

<form
	class="flex aspect-square h-full w-full flex-col items-center justify-center gap-8 px-16 py-8"
>
	<div class="flex flex-col items-center justify-center gap-4">
		<span class="text-fluid-lg text-black">AP Webtracker {gameName}</span>
		<button
			class="btn btn-success"
			onclick={() => {
				generateGame();
			}}
		>
			Start Game
		</button>
	</div>
	<div
		class="flex h-fit w-full flex-col items-start justify-center gap-4 rounded-md bg-primary p-4"
	>
		{#each difficulties as difficulty (difficulty.value)}
			<div class="flex flex-col gap-1">
				<div class="flex items-center gap-2">
					<input
						type="radio"
						name="sudoku-difficulty-radios"
						class="radio border-2 radio-sm"
						checked={selectedDifficulty?.value === difficulty.value}
						bind:value={difficulty.value}
						onclick={() => {
							selectedDifficulty = difficulty;
						}}
					/>
					<span class="text-fluid-sm text-primary-content">{difficulty.label}</span>
				</div>
				<div class="ml-7 text-fluid-xs">
					<span>{difficulty.description}</span>
				</div>
			</div>
		{/each}
	</div>
</form>
