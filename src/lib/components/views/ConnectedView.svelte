<script lang="ts">
	import ConnectionsPanel from '$lib/components/panels/ConnectionsPanel.svelte';
	import ChecksOverviewPanel from '$lib/components/panels/ChecksOverviewPanel.svelte';
	import PlayerTable from '$lib/components/tables/PlayerTable.svelte';
	import GameTrackerPanel from '$lib/components/panels/GameTrackerPanel.svelte';
	import MessagePanel from '$lib/components/panels/MessagePanel.svelte';
	import WidthResizer from '$lib/components/misc/WidthResizer.svelte';
	import { WidthManager } from '$lib/managers/width-manager.svelte';
	import { getUserContext } from '$lib/components/views/view-context';

	const viewConfiguration = $derived(getUserContext());
	let viewIndex = $derived(viewConfiguration.viewIndex);

	let connectionsOpen = $state(false);
	let playerOpen = $state(false);
	let messageOpen = $state(true);

	let playerRow = $derived(playerOpen ? '1fr' : 'min-content');
	let messageRow = $derived(messageOpen ? '1fr' : 'min-content');

	const widthManager = new WidthManager([
		{ fr: 1, minRem: 30, maxShare: 0.2 },
		{ fr: 3, minRem: 56, maxShare: 0.5 }
	]);
</script>

{#if viewIndex === 0}
	<div
		class={[
			'grid h-full min-h-0 items-stretch justify-center',
			'grid-cols-1 grid-rows-[min-content_minmax(0,1fr)] gap-y-8 md:gap-y-4',
			'lg:grid-cols-(--connected-view-columns) lg:grid-rows-[minmax(0,1fr)] lg:gap-y-0',
			'gap-x-4 2xl:gap-x-8',
			widthManager.isResizing && 'cursor-col-resize select-none'
		]}
		style:--connected-view-columns={widthManager.gridTemplateColumns}
		bind:clientWidth={widthManager.containerWidth}
	>
		<section
			class={[
				'relative grid content-start justify-items-center',
				'h-full min-h-0 w-full',
				'gap-y-8 md:gap-y-4 2xl:gap-y-8',
				'grid-rows-(--mobile-view-rows) md:grid-rows-(--desktop-view-rows)'
			]}
			style:--desktop-view-rows={`min-content ${playerRow} ${messageRow}`}
			style:--mobile-view-rows={`min-content ${playerRow} min-content`}
			bind:clientWidth={widthManager.measuredWidths[0]}
		>
			<ConnectionsPanel bind:open={connectionsOpen}></ConnectionsPanel>
			<PlayerTable bind:open={playerOpen}></PlayerTable>
			<MessagePanel bind:open={messageOpen}></MessagePanel>
		</section>

		<div class="hidden lg:contents">
			<WidthResizer {widthManager}></WidthResizer>
		</div>

		<section
			class={[
				'grid grid-rows-[min-content_1fr] items-center justify-items-center',
				'h-full min-h-0',
				'gap-y-8 2xl:gap-y-16'
			]}
			bind:clientWidth={widthManager.measuredWidths[1]}
		>
			<ChecksOverviewPanel></ChecksOverviewPanel>
			<GameTrackerPanel></GameTrackerPanel>
		</section>
	</div>
{:else if viewIndex === 1}

{/if}
