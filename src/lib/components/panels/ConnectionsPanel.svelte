<script lang="ts">
	import GlobeX from '@lucide/svelte/icons/globe-x';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import { connectionManager } from '$lib/clients/connection-manager.svelte';
	import type { Connection } from '$lib/clients/connection.svelte';

	let { open = $bindable() } = $props();

	let connections = $derived(connectionManager.connections);

	const removeConnection = (connection: Connection) => {
		connectionManager.removeConnection(connection.id);
	};
</script>

{#snippet connectionEntry(connection: Connection, slotIndex: number)}
	<div class="flex flex-row items-center gap-2">
		<button
			class="btn btn-square btn-error btn-xs"
			aria-label={`Disconnect ${connection.slotName}`}
			onclick={() => removeConnection(connection)}
		>
			<GlobeX class="h-4 w-4 text-white"></GlobeX>
		</button>
		<span class="text-fluid-base">
			{slotIndex} - {connection.slotName}
			{#if connection.connecting}
				<span class="text-fluid-xs">(connecting...)</span>
			{:else if connection.error}
				<span class="text-danger text-fluid-xs">(error connecting)</span>
			{/if}
		</span>
	</div>
{/snippet}

<details
	bind:open
	class={[
		'flex h-full w-full flex-col overflow-hidden',
		'details-content:flex details-content:min-h-0 details-content:flex-1 details-content:flex-col'
	]}
>
	<summary class="flex h-fit w-full cursor-pointer items-center justify-between">
		<h2 class="flex items-center gap-2 text-fluid-base md:text-fluid-lg">
			Slot Connections
			<span class="text-fluid-sm"> ({connections.length})</span>
		</h2>
		<div class="flex h-full items-center gap-2">
			<ChevronDown class={['icon icon-md transition duration-300', open ? '-scale-y-100' : '']}
			></ChevronDown>
		</div>
	</summary>
	<div
		class={[
			'flex h-full min-h-0 flex-col',
			'mt-4 gap-2 p-4 2xl:gap-4',
			'card border-4 border-accent'
		]}
	>
		{#each connections as connection, i (connection.id)}
			{@render connectionEntry(connection, i + 1)}
		{/each}
	</div>
</details>
