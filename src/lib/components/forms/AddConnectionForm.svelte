<script lang="ts">
	import { connectionManager } from '$lib/clients/connection-manager.svelte';

	let { additionalConnectionSlotName = $bindable() } = $props();

	let connectedPlayers = $derived(connectionManager.connectedPlayers);
	let disconnectedPlayers = $derived(
		connectionManager.players?.filter((player) => !connectedPlayers.includes(player))
	);
</script>

<form class="flex w-full" novalidate>
	<fieldset class="fieldset w-full">
		<legend class="fieldset-legend">Additional Slot Name</legend>
		<select class="select w-full" bind:value={additionalConnectionSlotName}>
			{#if !additionalConnectionSlotName}
				<option class="font-open-sans" value={null}> Select a slot </option>
			{/if}
			{#each disconnectedPlayers as player (player?.slot)}
				<option class="font-open-sans" value={player?.name}>
					{player?.name}
				</option>
			{/each}
		</select>
	</fieldset>
</form>
