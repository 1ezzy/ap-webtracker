<script lang="ts">
	import { WidthManager } from '$lib/managers/width-manager.svelte';
	import ConnectionsPanel from '$lib/components/panels/ConnectionsPanel.svelte';
	import ConnectionsOverviewPanel from '$lib/components/panels/ConnectionsOverviewPanel.svelte';
	import PlayerTable from '$lib/components/tables/PlayerTable.svelte';
	import GameTrackerPanel from '$lib/components/panels/GameTrackerPanel.svelte';
	import MessagePanel from '$lib/components/panels/MessagePanel.svelte';
	import WidthResizer from '$lib/components/misc/WidthResizer.svelte';
	import { localStorageStore } from '$lib/stores/local-storage.svelte';

	let connectionsOpen = localStorageStore('connections-panel-open', false);
	let playersOpen = localStorageStore('players-panel-open', false);
	let messagesOpen = localStorageStore('messages-panel-open', true);
	let connectionsOverviewOpen = localStorageStore('connections-overview-panel-open', false);

	let playerRow = $derived(playersOpen.value ? '1fr' : 'min-content');
	let messageRow = $derived(messagesOpen.value ? '1fr' : 'min-content');

	const widthManager = new WidthManager([
		{ fr: 1, minRem: 30, maxShare: 0.2 },
		{ fr: 3, minRem: 56, maxShare: 0.5 }
	]);
</script>

<div
	class={[
		'grid h-full min-h-0 items-stretch justify-center',
		'grid-cols-1 grid-rows-[min-content_minmax(0,1fr)] gap-y-8 md:gap-y-4',
		'lg:grid-cols-(--connected-view-columns) lg:grid-rows-[minmax(0,1fr)] lg:gap-y-0',
		'gap-x-4 2xl:gap-x-8',
		widthManager.isResizing && 'cursor-col-resize select-none'
	]}
	style:--connected-view-columns={widthManager.gridTemplateColumns}
	style:view-transition-name="webtracker-subview"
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
		<ConnectionsPanel bind:open={connectionsOpen.value}></ConnectionsPanel>
		<PlayerTable bind:open={playersOpen.value}></PlayerTable>
		<MessagePanel bind:open={messagesOpen.value}></MessagePanel>
	</section>

	<div class="hidden lg:contents">
		<WidthResizer {widthManager}></WidthResizer>
	</div>

	<section
		class={[
			'grid grid-rows-[min-content_1fr] items-center justify-items-center',
			'h-full min-h-0',
			'gap-y-8 md:gap-y-4 2xl:gap-y-8'
		]}
		bind:clientWidth={widthManager.measuredWidths[1]}
	>
		<ConnectionsOverviewPanel bind:open={connectionsOverviewOpen.value}></ConnectionsOverviewPanel>
		<GameTrackerPanel></GameTrackerPanel>
	</section>
</div>
