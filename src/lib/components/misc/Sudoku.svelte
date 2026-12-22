<script lang="ts">
	import { Item } from 'archipelago.js';
	import { getSudoku } from 'sudoku-gen';
	import logo from '$lib/assets/images/archipelago-logo.webp';
	import { connectionManager } from '$lib/clients/connection-manager.svelte';
	import { getUserContext } from '../views/connected-view-context';
	import Trophy from '@lucide/svelte/icons/trophy';
	import type { Difficulty } from 'sudoku-gen/dist/types/difficulty.type';
	import type { Sudoku } from 'sudoku-gen/dist/types/sudoku.type';

	let modal = $state<HTMLDialogElement | null>(null);

	const connectedViewConfiguration = $derived(getUserContext());
	let activeGameIndex = $derived(connectedViewConfiguration.activeGameIndex);
	let activeConnection = $derived(connectionManager.connections[activeGameIndex]);

	let checksRemaining = $derived(activeConnection.checksTotal - activeConnection.numChecksObtained);

	let selectedDifficulty = $state({ label: 'Easy', value: 'easy', description: 'One random hint' });
	let difficulties = $state([
		{ label: 'Easy', value: 'easy', description: 'One random hint' },
		{
			label: 'Medium',
			value: 'medium',
			description: 'Choose from three hints, receiving player visible'
		},
		{
			label: 'Hard',
			value: 'hard',
			description: 'Choose from three hints, receiving player and item type visible'
		},
		{
			label: 'Expert',
			value: 'expert',
			description:
				'Choose from three hints, receiving player and item type visible, plus one random hint'
		}
	]);

	let sudoku = $state<Sudoku | undefined>();
	let puzzleInitial = $derived(sudoku?.puzzle);
	let puzzleSolution = $derived(sudoku?.solution);
	let puzzleValid = $state(false);
	let puzzleValidError = $state(false);
	let puzzleActive = $derived.by(() => {
		let rows = [];
		// let sudokuPuzzle = sudoku?.puzzle;
		let sudokuPuzzle = sudoku?.solution;

		if (!sudokuPuzzle) {
			return;
		}

		// create 9 substring arrays to define each row
		for (let i = 0; i < sudokuPuzzle.length; i += 9) {
			rows.push(sudokuPuzzle.slice(i, i + 9));
		}

		// split substring in each array into individual array items
		rows = rows.map((row) => {
			return row.split('');
		});

		// map array items to number/null
		rows = rows.map((row) => {
			return row.map((value) => {
				if (value !== '-') {
					return Number(value);
				} else {
					return null;
				}
			});
		});

		return rows;
	});

	let puzzleTimer = $state<number>(0);
	let puzzleTimerInterval = $state<NodeJS.Timeout | undefined>();
	let puzzleTimerFormatted = $derived.by(() => {
		let timeSegments = [0, 0, 0];

		if (puzzleTimer > 3600) {
			timeSegments[0] = Math.floor(puzzleTimer / 60);
			timeSegments = [...timeSegments];
		}
		if (puzzleTimer > 60) {
			timeSegments[1] = Math.floor(puzzleTimer / 60) % 60;
			timeSegments = [...timeSegments];
		}
		timeSegments[2] = puzzleTimer % 60;
		timeSegments = [...timeSegments];

		return timeSegments;
	});

	let hintLocationOptionsLocationIds = $state<number[]>([]);
	let hintRewardOptions = $derived<Item[]>(
		hintLocationOptionsLocationIds.map((locationId) => {
			return activeConnection.remainingItems.filter((item) => {
				return item.locationId === locationId;
			})[0];
		})
	);
	let hintRewardSelectionIndex = $state<number>(-1);

	const generatePuzzle = (): void => {
		sudoku = getSudoku(selectedDifficulty.value as Difficulty);

		stopwatch();
	};

	const stopwatch = (): void => {
		puzzleTimerInterval ??= setInterval(() => {
			puzzleTimer++;
		}, 1000);
	};

	const checkPuzzleValid = (): void => {
		if (!puzzleActive) {
			return;
		}
		const puzzleFlatToString = puzzleActive.flat().join('');
		puzzleValid = puzzleFlatToString === puzzleSolution;

		if (puzzleValid) {
			completePuzzle();
		} else {
			puzzleValidError = true;
			setTimeout(() => {
				puzzleValidError = false;
			}, 5000);
		}
	};

	const completePuzzle = (): void => {
		if (puzzleTimerInterval) {
			clearInterval(puzzleTimerInterval);
		}

		hintLocationOptionsLocationIds = activeConnection.generateRandomUnhintedLocations(
			determineHintCountFromDifficulty()
		);

		if (hintLocationOptionsLocationIds.length > 0) {
			modal?.showModal();
		}
	};

	const determineHintCountFromDifficulty = (): number => {
		let hintsToGenerate = 0;
		if (selectedDifficulty.value === 'easy') {
			hintsToGenerate = 1;
		} else if (selectedDifficulty.value === 'medium' || selectedDifficulty.value === 'hard') {
			hintsToGenerate = 3;
		} else if (selectedDifficulty.value === 'expert') {
			hintsToGenerate = 4;
		}

		return hintsToGenerate;
	};

	const forefitPuzzle = (): void => {
		if (puzzleTimerInterval) {
			clearInterval(puzzleTimerInterval);
		}
		clearPuzzleState();
	};

	const clearPuzzleState = (): void => {
		// clear puzzle state
		sudoku = undefined;

		// clear derived active puzzle state
		puzzleTimer = 0;
		puzzleTimerInterval = undefined;
		puzzleValid = false;
		puzzleValidError = false;

		// clear hint information
		hintRewardSelectionIndex = -1;
		hintLocationOptionsLocationIds = [];
	};

	const updateSudokuPuzzleCell = (i: number, j: number, value: string): void => {
		if (!puzzleActive) {
			return;
		}
		puzzleActive[i][j] = Number(value);
		puzzleActive = [...puzzleActive];
	};

	const confirmHintRewardSelections = () => {
		const selectedHintLocationId = hintRewardOptions[hintRewardSelectionIndex].locationId;

		let finalHintLocationIds = [selectedHintLocationId];
		if (hintRewardOptions.length > 3) {
			finalHintLocationIds.push(hintRewardOptions[3].locationId);
		}
		activeConnection.hintLocations(finalHintLocationIds);

		clearPuzzleState();
		modal?.close();
	};

	const getCellBorderTailwindClasses = (i: number, j: number): string => {
		let classes = '';

		if (i !== 8) {
			classes = classes.concat('border-b-4 ');
		}
		if (j !== 8) {
			classes = classes.concat('border-r-4 ');
		}

		if (i % 3 === 2) {
			classes = classes.concat('border-b-black ');
		} else {
			classes = classes.concat('border-b-zinc-400 ');
		}
		if (j % 3 === 2) {
			classes = classes.concat('border-r-black ');
		} else {
			classes = classes.concat('border-r-zinc-400 ');
		}

		return classes;
	};

	const getCellWrapperBorderTailwindClasses = (i: number, j: number): string => {
		let borderClassesBottom =
			'before:content-[""] before:absolute before:bg-black before:bottom-0 before:left-0 before:w-full before:h-1 ';
		let borderClassesRight =
			'after:bottom-0 after:right-0 after:w-1 after:h-full after:content-[""] after:absolute after:bg-black  ';

		let returnString = '';
		if (i % 3 === 2 && i !== 8) {
			returnString += borderClassesBottom;
		}
		if (j % 3 === 2 && j !== 8) {
			returnString += borderClassesRight;
		}

		return returnString;
	};

	const checkCellStartingCell = (i: number, j: number): boolean => {
		if (!puzzleInitial) {
			return true;
		}
		return puzzleInitial.at(i * 9 + j) === '-' ? false : true;
	};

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

	const handleCellKeydown = (value: number | null, event: KeyboardEvent) => {
		if (
			event.getModifierState('Meta') ||
			event.getModifierState('Control') ||
			event.getModifierState('Alt')
		) {
			return;
		}

		if (event.key.length !== 1 || event.key === '\x00') {
			return;
		}

		if ((event.key < '1' || event.key > '9') && event.key !== '.' && event.key !== '-') {
			event.preventDefault();
		}

		if (value) {
			event.preventDefault();
		}
	};

	const handleCellInput = (
		i: number,
		j: number,
		event: Event & {
			currentTarget: EventTarget & HTMLInputElement;
		}
	) => {
		const inputValue = event.currentTarget.value;

		if (inputValue.length > 1) {
			event.preventDefault();
		} else {
			updateSudokuPuzzleCell(i, j, inputValue);
		}
	};
</script>

{#snippet sudokuStartView()}
	<form class="flex flex-col items-center justify-center gap-8 p-8">
		<div class="flex flex-col items-center justify-center gap-4">
			<span class="text-fluid-lg text-black">AP Webtracker Sudoku</span>
			<button
				class="btn btn-success"
				onclick={() => {
					generatePuzzle();
				}}
			>
				Start Puzzle
			</button>
		</div>
		<div
			class="flex h-full w-full flex-col items-start justify-center gap-4 rounded-md bg-primary p-4"
		>
			{#each difficulties as difficulty (difficulty.value)}
				<div class="flex flex-col gap-1">
					<div class="flex items-center gap-2">
						<input
							type="radio"
							name="sudoku-difficulty-radios"
							class="radio border-2 radio-sm"
							checked={selectedDifficulty.value === difficulty.value}
							bind:value={difficulty.value}
							onclick={() => {
								selectedDifficulty = difficulty;
							}}
						/>
						<span class="text-fluid-sm text-primary-content">{difficulty.label}</span>
					</div>
					<div class="ml-8 text-fluid-xs">
						<span>{difficulty.description}</span>
					</div>
				</div>
			{/each}
		</div>
	</form>
{/snippet}

{#snippet sudokuStartPanel()}
	<span class="text-center text-fluid-xl">Slot Information for Sudoku</span>
	<div class="flex flex-col gap-2 rounded-md bg-accent p-4 text-center text-accent-content">
		<span class="text-fluid-lg underline">{activeConnection.slotName}</span>
		<span class="text-fluid-base">{checksRemaining} checks remaining</span>
	</div>
{/snippet}

{#snippet sudokuBoard()}
	<div
		class="grid aspect-square grid-cols-9 grid-rows-9 items-center justify-items-center border-4 border-black"
	>
		{let focusedNumber = $state(0)}
		{#each puzzleActive as row, i (i)}
			{#each row as cell, j (j)}
				<div class={['relative flex h-full w-full', getCellWrapperBorderTailwindClasses(i, j)]}>
					{let cellValue = $derived(cell)}
					{let isCellStartingCell = $state(checkCellStartingCell(i, j))}
					<div
						class={[
							'flex h-full w-full items-center justify-center p-px',
							'text-fluid-base text-black',
							{ 'cursor-text': !isCellStartingCell },
							getCellBorderTailwindClasses(i, j)
						]}
					>
						{#if isCellStartingCell}
							<button
								class={[
									'h-full w-full cursor-pointer text-primary',
									{ 'inset-ring-4 inset-ring-primary': focusedNumber === cellValue }
								]}
								onmousedown={() => {
									if (cellValue) {
										if (focusedNumber && focusedNumber === cellValue) {
											focusedNumber = 0;
										} else {
											focusedNumber = cellValue;
										}
									}
								}}
							>
								{cellValue}
							</button>
						{:else}
							<input
								class={[
									'h-full w-full appearance-none text-center',
									{ 'inset-ring-4 inset-ring-primary': focusedNumber === cellValue },
									'outline-none focus:inset-ring-4 focus:inset-ring-success'
								]}
								type="number"
								bind:value={cellValue}
								onkeydown={(event) => handleCellKeydown(cellValue, event)}
								oninput={(event) => handleCellInput(i, j, event)}
								onmousedown={() => {
									if (cellValue) {
										if (focusedNumber && focusedNumber === cellValue) {
											focusedNumber = 0;
										} else {
											focusedNumber = cellValue;
										}
									} else {
										focusedNumber = 0;
									}
								}}
							/>
						{/if}
					</div>
				</div>
			{/each}
		{/each}
	</div>
{/snippet}

{#snippet sudokuBoardPanel()}
	<div class="flex flex-col items-center gap-2">
		<span class="text-center text-fluid-xl">{selectedDifficulty.label} Sudoku</span>
		<span class="flex w-fit gap-1 text-center text-fluid-base">
			{puzzleTimerFormatted[0].toString().padStart(2, '0')}
			<span class="animate-pulse">:</span>
			{puzzleTimerFormatted[1].toString().padStart(2, '0')}
			<span class="animate-pulse">:</span>
			{puzzleTimerFormatted[2].toString().padStart(2, '0')}
		</span>
	</div>
	<div class="my-auto flex flex-col gap-4 text-center">
		{#if puzzleValid}
			<button
				class="btn btn-accent btn-lg"
				onclick={() => {
					forefitPuzzle();
				}}
			>
				Start New Puzzle
			</button>
		{:else}
			{#if puzzleValidError}
				<div
					role="tooltip"
					class="tooltip-open tooltip tooltip-error"
					data-tip="Puzzle still invalid!"
				>
					<button class="btn btn-disabled bg-error text-error-content btn-lg">Check Puzzle</button>
				</div>
			{:else}
				<button
					class="btn btn-accent btn-lg"
					onclick={() => {
						checkPuzzleValid();
					}}
				>
					Check Puzzle
				</button>
			{/if}

			<button
				class="btn btn-accent btn-lg"
				onclick={() => {
					forefitPuzzle();
				}}
			>
				Forefit
			</button>
		{/if}
	</div>
	<div class="flex flex-col gap-2 text-center">
		<span class="text-center text-fluid-xl">Completion Status</span>
		<span
			class={[
				'text-center text-fluid-base',
				{ 'text-error': !puzzleValid },
				{ 'text-success': puzzleValid }
			]}
		>
			{puzzleValid ? 'Complete!' : 'Incomplete'}
		</span>
	</div>
{/snippet}

{#snippet hintRewardSelections()}
	{#if hintRewardOptions.length > 3}
		{let hintRewardOptionsBonusOption = $derived(hintRewardOptions[3])}
		<div role="alert" class="mb-2 alert alert-success">
			<Trophy></Trophy>
			<span>
				Bonus Hint: {hintRewardOptionsBonusOption.name} for {hintRewardOptionsBonusOption.receiver}
			</span>
		</div>
	{/if}
	<div
		class={['grid grid-cols-(--reward-cols) flex-row justify-items-center gap-8']}
		style:--reward-cols={`repeat(${Math.min(3, hintRewardOptions.length)},minmax(0, 1fr))`}
	>
		{#each hintRewardOptions.slice(0, 3) as option, index (index)}
			{@render hoverRewardCard(option, index)}
		{/each}
	</div>
{/snippet}

{#snippet hoverRewardCard(item: Item, index: number)}
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<div
		class="hover-3d"
		role="button"
		tabindex={1}
		onclick={() => {
			hintRewardSelectionIndex = index;
		}}
	>
		<div
			class={[
				'h-80 w-60 p-4',
				'grid grid-rows-3 justify-items-center gap-8',
				'rounded-md border-4 border-white bg-white/70',
				'ring-offset-2 ring-offset-base-100',
				{ 'ring-4 ring-success ': hintRewardSelectionIndex === index }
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
				{#if selectedDifficulty.value === 'hard' || selectedDifficulty.value === 'expert'}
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
{/snippet}

<dialog
	bind:this={modal}
	class="modal"
	onkeydown={(event) => {
		if (event.key === 'Escape') {
			event.preventDefault();
		}
	}}
>
	<form
		class={[
			'modal-box flex max-w-fit flex-col border-4 border-white p-12',
			{ 'gap-12': hintRewardOptions.length < 4 },
			{ 'gap-8': hintRewardOptions.length === 4 }
		]}
		method="dialog"
	>
		<h3 class="text-fluid-xl">Select Hint Reward - {selectedDifficulty.label}</h3>
		{@render hintRewardSelections()}
		<div class="modal-action">
			<div class="flex gap-2">
				<button
					class="btn btn-success"
					disabled={hintRewardSelectionIndex < 0}
					onclick={() => {
						confirmHintRewardSelections();
					}}
				>
					Select Reward
				</button>
			</div>
		</div>
	</form>
</dialog>
<div
	class="grid w-full grid-cols-1 grid-rows-[1fr_auto] gap-4 2xl:h-full 2xl:grid-cols-[auto_1fr] 2xl:grid-rows-1 2xl:gap-8"
>
	<div
		class={[
			'm-auto aspect-square h-full min-h-0 rounded-md border-4 2xl:max-h-full',
			{ 'border-primary': !puzzleValidError },
			{ 'border-error': puzzleValidError }
		]}
	>
		<div class="flex h-full items-center justify-center bg-white">
			{#if !sudoku}
				{@render sudokuStartView()}
			{:else}
				{@render sudokuBoard()}
			{/if}
		</div>
	</div>
	<div class="px-4 max-2xl:min-h-40 2xl:w-full">
		<div
			class="flex h-full w-full flex-row items-center justify-center gap-8 2xl:flex-col 2xl:justify-start"
		>
			{#if !sudoku}
				{@render sudokuStartPanel()}
			{:else}
				{@render sudokuBoardPanel()}
			{/if}
		</div>
	</div>
</div>
