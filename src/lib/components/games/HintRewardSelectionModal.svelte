<script lang="ts">
	import type { Item } from 'archipelago.js';
	import type { Snippet } from 'svelte';

	let {
		modal = $bindable(),
		hintRewardOptions,
		hintRewardSelectionIndex,
		rewardSelectionSnippet,
		confirmHintRewardSelections,
		gameDifficulty
	}: {
		modal: HTMLDialogElement | null;
		hintRewardOptions: (Item | undefined)[] | undefined;
		hintRewardSelectionIndex: number;
		rewardSelectionSnippet: Snippet;
		confirmHintRewardSelections: () => void;
		gameDifficulty?: string | undefined;
	} = $props();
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
		<h3 class="text-fluid-xl">Select Hint Reward {gameDifficulty ? `- ${gameDifficulty}` : ''}</h3>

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
