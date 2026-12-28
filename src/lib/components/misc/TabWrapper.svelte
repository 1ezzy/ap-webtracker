<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { SubviewlModel } from '$lib/types/subview.types';

	let {
		subviewModel = $bindable(),
		index,
		tabLabel,
		tabContent
	}: {
		subviewModel: SubviewlModel;
		index: number;
		tabLabel: string;
		tabContent: Snippet;
	} = $props();
</script>

<input
	type="radio"
	class={['tab mb-2']}
	name="game-tracker-panel-tabs-1"
	value={`game-tracker-panel-tab-${index}`}
	aria-label={tabLabel}
	checked={index === 0}
	onclick={() => {
		subviewModel.selectedSubviewIndex = index;
	}}
/>
<div class="tab-content">
	{@render tabContent()}
</div>
