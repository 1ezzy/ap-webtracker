<script lang="ts">
	import Plus from '@lucide/svelte/icons/plus';
	import { connectionManager } from '$lib/clients/connection-manager.svelte';
	import { Connection } from '$lib/clients/connection.svelte';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';

	let connections = $derived(connectionManager.connections);

	let open = $state(true);
</script>

{#snippet gamePanel(connection: Connection)}
	{let gameName = $derived(connection.gameName)}
	{let slotName = $derived(connection.slotName)}
	{let checksObtained = $derived(connection.checksObtained)}
	{let checksTotal = $derived(connection.checksTotal)}

	<div class="flex h-full w-64 min-w-64 flex-col gap-4 rounded-lg bg-secondary px-4 py-2">
		<div class="flex flex-col">
			<span class="overflow-hidden text-fluid-sm text-nowrap text-ellipsis">
				{gameName}
				{#if connection.connecting}
					<span class="text-fluid-xs">(connecting...)</span>
				{:else if connection.error}
					<span class="text-danger text-fluid-xs">(error connecting)</span>
				{/if}
			</span>
			<span class="text-fluid-xs text-base-100">({slotName})</span>
		</div>
		<div class="flex h-fit flex-col items-start justify-end leading-snug">
			<div class="flex h-fit items-center gap-2">
				<span class="text-fluid-xl">{checksObtained} / {checksTotal}</span>
			</div>
			<span class="text-fluid-xs text-base-100">checks</span>
		</div>
	</div>
{/snippet}

{#snippet connectionPanel()}
	<div
		class={[
			'grid h-full w-64 min-w-64 grid-rows-2 justify-items-center gap-2',
			'rounded-lg border-3 border-dashed border-secondary px-4 py-2',
			'transition-[background-color] duration-150 hover:bg-secondary/50'
		]}
		role="button"
		tabindex={1}
	>
		<span class="self-end">Add New Connection</span>
		<Plus class="h-8 w-8 self-start"></Plus>
	</div>
{/snippet}

<details
	bind:open
	class={[
		'flex h-full w-full flex-col overflow-hidden',
		'details-content:flex details-content:min-h-0 details-content:flex-1 details-content:flex-col'
	]}
>
	<summary class="flex h-fit w-full items-center justify-between">
		<h2 class="flex items-center gap-2 text-fluid-lg">Checks Overview</h2>
		<div class="flex h-full items-center gap-2">
			<ChevronDown class={['icon icon-md transition duration-300', open ? '-scale-y-100' : '']}
			></ChevronDown>
		</div>
	</summary>
	<div
		class={[
			'flex h-full min-h-0 flex-col overflow-x-scroll',
			'mt-4 gap-2 p-4 2xl:gap-4',
			'card border-4 border-secondary'
		]}
	>
		<div class="flex h-full w-max flex-row gap-x-4">
			{#each connections as connection (connection.id)}
				{@render gamePanel(connection)}
			{/each}
			{@render connectionPanel()}
		</div>
	</div>
</details>
