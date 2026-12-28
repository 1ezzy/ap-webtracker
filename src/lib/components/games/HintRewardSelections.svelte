<script lang="ts">
	import type { Item } from 'archipelago.js';
	import logo from '$lib/assets/images/archipelago-logo.webp';
	import type { GenericGame } from '$lib/components/games/game.svelte';
	import Trophy from '@lucide/svelte/icons/trophy';

	let { game }: { game: GenericGame } = $props();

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

{#snippet hoverRewardCard(item: Item | undefined, index: number)}
	{#if item}
		<!-- svelte-ignore a11y_click_events_have_key_events -->

		<div
			class="hover-3d"
			role="button"
			tabindex={1}
			onclick={() => {
				game.hintRewardSelectionIndex = index;
			}}
		>
			<div
				class={[
					'h-80 w-60 p-4',
					'grid grid-rows-3 justify-items-center gap-8',
					'rounded-md border-4 border-white bg-white/70',
					'ring-offset-2 ring-offset-base-100',
					{ 'ring-4 ring-success ': game.hintRewardSelectionIndex === index }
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
					<span class={['text-center text-fluid-xs', getItemClassificationTailwindClass(item)]}>
						{getItemClassification(item)}
					</span>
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

{#if game.hintRewardOptions && game.hintRewardOptions.length > 3}
	{let hintRewardOptionsBonusOption = $derived(game.hintRewardOptions[3])}
	<div role="alert" class="mb-2 alert alert-success">
		<Trophy></Trophy>
		<span>
			Bonus Hint: {hintRewardOptionsBonusOption?.name} for {hintRewardOptionsBonusOption?.receiver}
		</span>
	</div>
{/if}
<div
	class={['grid grid-cols-(--reward-cols) flex-row justify-items-center gap-8']}
	style:--reward-cols={`repeat(${Math.min(3, game.hintRewardOptions?.length ?? 0)},minmax(0, 1fr))`}
>
	{#each game.hintRewardOptions?.slice(0, 3) as option, index (index)}
		{@render hoverRewardCard(option, index)}
	{/each}
</div>
