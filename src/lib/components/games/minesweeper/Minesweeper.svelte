<!-- <script lang="ts">
	import { Minesweeper } from '$lib/components/games/minesweeper/minesweeper-game.svelte';
	import GameShell from '$lib/components/games/GameShell.svelte';

	let minesweeper = $state(new Minesweeper());
	let difficulties = $derived(minesweeper.difficulties);
	let selectedDifficulty = $state(minesweeper.difficulties[0]);

	const generateGame = (): void => {
		minesweeper.generateGame();
	};
</script>

<GameShell
	gameName="Minesweeper"
	gameActive={!!minesweeper}
	{difficulties}
	bind:selectedDifficulty
	{generateGame}
></GameShell> -->
