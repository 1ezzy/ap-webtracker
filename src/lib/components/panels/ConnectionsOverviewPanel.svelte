<script lang="ts">
	import Plus from '@lucide/svelte/icons/plus';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import { connectionManager } from '$lib/clients/connection-manager.svelte';
	import { Connection } from '$lib/clients/connection.svelte';
	import { viewConfigurationStore } from '$lib/stores/view-configuration-store.svelte';
	import X from '@lucide/svelte/icons/x';

	let { open = $bindable() } = $props();

	let connections = $derived(connectionManager.connections);

	const viewConfiguration = viewConfigurationStore;
	let activeConnectionIndex = $derived(viewConfiguration.activeConnectionIndex);

	let modal = $state<HTMLDialogElement | null>(null);

	const connectAdditionalSlot = () => {
		if (selectedSlot) {
			connectionManager.addConnection(selectedSlot.name);
		}
	};

	const disconnectSlot = (event: MouseEvent, index: number) => {
		event.stopPropagation();
		if (connections.length > 1) {
			viewConfiguration.activeConnectionIndex = 0;
			connectionManager.removeConnection(connections[index].id);
		}
	};

	let connectedPlayers = $derived(connectionManager.connectedPlayers);
	let disconnectedPlayers = $derived(
		connectionManager.players?.filter((player) => !connectedPlayers.includes(player))
	);

	let selectedPlayerConnectionIndex = $state<number | undefined>(undefined);
	let selectedSlot = $derived.by(() => {
		if (selectedPlayerConnectionIndex !== undefined) {
			return disconnectedPlayers?.[selectedPlayerConnectionIndex];
		} else {
			return undefined;
		}
	});
</script>

{#snippet gamePanel(connection: Connection, index: number)}
	{let gameName = $derived(connection.gameName)}
	{let slotName = $derived(connection.slotName)}
	{let numChecksObtained = $derived(connection.numChecksObtained)}
	{let checksTotal = $derived(connection.checksTotal)}
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<div
		class={[
			'relative flex h-full w-64 min-w-64 flex-col',
			'gap-4 rounded-lg bg-secondary px-4 py-2',
			'cursor-pointer ring-offset-4 ring-offset-base-100',
			{ 'ring-4': activeConnectionIndex === index },
			{ 'ring-success': activeConnectionIndex === index }
		]}
		role="button"
		tabindex={1}
		onclick={() => {
			viewConfiguration.activeConnectionIndex = index;
		}}
	>
		{#if index > 0}
			<button
				class="btn absolute top-1 right-1 btn-square h-4 w-4 btn-error"
				onclick={(event) => {
					disconnectSlot(event, index);
				}}
			>
				<X class="text-white"></X>
			</button>
		{/if}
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
				<span class="text-fluid-xl">{numChecksObtained} / {checksTotal}</span>
			</div>
			<span class="text-fluid-xs text-base-100">checks</span>
		</div>
	</div>
{/snippet}

{#snippet connectionPanel()}
	<button
		class={[
			'grid h-full w-64 min-w-64  justify-items-center gap-2',
			'rounded-lg border-3 border-dashed  px-4 py-2',
			'transition-[background-color] duration-150',
			{
				'grid-rows-2': !connectionManager.slotConnecting,
				'grid-rows-1': connectionManager.slotConnecting
			},
			{
				'border-secondary': !connectionManager.slotConnecting,
				'border-secondary/50': connectionManager.slotConnecting
			},
			{ 'hover:bg-secondary/50': !connectionManager.slotConnecting }
		]}
		onclick={() => {
			if (!connectionManager.slotConnecting) {
				modal?.showModal();
			}
		}}
	>
		{#if !connectionManager.slotConnecting}
			<span class="self-end">Add New Connection</span>
			<Plus class="h-8 w-8 self-start"></Plus>
		{:else}
			<span class="w-3/4 self-center">Connecting another slot...</span>
		{/if}
	</button>
{/snippet}

{#snippet additionalSlotsList()}
	<div class="flex max-h-[50vh] w-full flex-col gap-4 overflow-y-scroll p-2">
		{#each disconnectedPlayers as player, index (player?.slot)}
			<label class="card flex-row rounded-md bg-base-300">
				{let inputEl: HTMLInputElement;}
				<input
					type="radio"
					name="card-player"
					value="card-player-{index}"
					onclick={() => {
						if (player !== selectedSlot) {
							selectedPlayerConnectionIndex = index;
						}
					}}
					bind:this={inputEl}
				/>
				<div class="card-body cursor-pointer flex-row p-4">
					<input
						type="radio"
						name="card-player-radio"
						value="card-player-radio-{index}"
						class="radio mt-0.5 radio-xs"
						checked={player === selectedSlot}
						onclick={() => {
							inputEl.click();
						}}
					/>
					<span>{player?.name}</span>
				</div>
			</label>
		{/each}
	</div>
{/snippet}

<dialog bind:this={modal} class="modal">
	<form class="modal-box border-4 border-white" method="dialog">
		<h3 class="mb-4 text-fluid-xl">Connect Additional Slot</h3>
		{@render additionalSlotsList()}
		<div class="modal-action">
			<div class="flex gap-2">
				<button
					class="btn"
					onclick={() => {
						selectedPlayerConnectionIndex = undefined;
					}}
				>
					Close
				</button>
				<button
					class="btn btn-success"
					onclick={() => {
						connectAdditionalSlot();
						selectedPlayerConnectionIndex = undefined;
					}}
				>
					Connect
				</button>
			</div>
		</div>
	</form>
</dialog>

<details
	bind:open
	class={[
		'flex h-full w-full flex-col overflow-hidden',
		'details-content:flex details-content:min-h-0 details-content:flex-1 details-content:flex-col'
	]}
>
	<summary class="flex h-fit w-full cursor-pointer items-center justify-between">
		<h2 class="flex items-center gap-2 text-fluid-base md:text-fluid-lg">Checks Overview</h2>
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
			{#each connections as connection, index (connection.id)}
				{@render gamePanel(connection, index)}
			{/each}
			{@render connectionPanel()}
		</div>
	</div>
</details>
