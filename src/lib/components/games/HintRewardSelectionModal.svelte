<script lang="ts">
	import type { Item } from 'archipelago.js';
	import type { Snippet } from 'svelte';
	import type { Connection } from '$lib/clients/connection.svelte';

	let {
		modal = $bindable(),
		activeConnection,
		gameDifficulty,
		hintRewardOptions,
		hintRewardSelectionIndex,
		rewardSelectionSnippet,
		clearGameState
	}: {
		modal: HTMLDialogElement | null;
		activeConnection: Connection;
		gameDifficulty: string | undefined;
		hintRewardOptions: (Item | undefined)[] | undefined;
		hintRewardSelectionIndex: number;
		rewardSelectionSnippet: Snippet;
		clearGameState: () => void;
	} = $props();

	const confirmHintRewardSelections = () => {
		if (!hintRewardOptions) {
			return;
		}
		const selectedHintLocationId = hintRewardOptions[hintRewardSelectionIndex]?.locationId;

		let finalHintLocationIds = [selectedHintLocationId];
		if (hintRewardOptions.length > 3) {
			finalHintLocationIds.push(hintRewardOptions[3]?.locationId);
		}
		activeConnection.hintLocations(
			finalHintLocationIds.filter((location) => location !== undefined)
		);

		clearGameState();
		modal?.close();
	};
</script>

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
			{ 'gap-12': hintRewardOptions && hintRewardOptions.length < 4 },
			{ 'gap-8': hintRewardOptions && hintRewardOptions.length === 4 }
		]}
		method="dialog"
	>
		<h3 class="text-fluid-xl">Select Hint Reward - {gameDifficulty}</h3>

		{@render rewardSelectionSnippet()}
		<div class="modal-action">
			<div class="flex gap-2">
				<button class="btn"> Close </button>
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
