<script lang="ts">
	import { connectionManager } from '$lib/clients/connection-manager.svelte';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';

	let players = $derived(connectionManager.players);
	let playerStatuses = $derived(await connectionManager.playerStatusesPromise);
	let activePlayerSlotIDs = $derived([...connectionManager.connectedSlots]);

	let { open = $bindable(false) } = $props();
</script>

<details
	class={[
		'flex h-full w-full flex-col overflow-hidden',
		'details-content:flex details-content:min-h-0 details-content:flex-1 details-content:flex-col'
	]}
>
	<summary class="flex h-fit w-full items-center justify-between" onclick={() => (open = !open)}>
		<h2 class="flex items-center gap-2 text-fluid-base md:text-fluid-lg">
			Room Info
			<span class="text-fluid-sm"> ({players?.length})</span>
		</h2>
		<ChevronDown class={['icon-md transition duration-300', open ? '-scale-y-100' : '']}
		></ChevronDown>
	</summary>
	<div class="mt-4 flex min-h-0 flex-1 flex-col">
		<div
			class="min-h-0 flex-1 overflow-y-auto rounded-box border border-base-content/5 bg-base-100 text-fluid-xs"
		>
			<table class="table w-full">
				<thead class="bg-accent text-primary-content">
					<tr class="h-12">
						<th class="table-cell w-fit"></th>
						<th class="table-cell w-1/2">Player</th>
						<th class="table-cell w-1/2">Game</th>
					</tr>
				</thead>
				<tbody>
					{#each players as player, index (player?.name)}
						<tr class={['h-8', { 'text-green-500': activePlayerSlotIDs.includes(index + 1) }]}>
							<td class="table-cell">
								<div
									class={[
										'badge badge-xs',
										{ 'bg-red-500': playerStatuses[index] !== 5 },
										{ 'bg-green-500': playerStatuses[index] === 5 }
									]}
								></div>
							</td>
							<td class="table-cell">{player?.name}</td>
							<td class="table-cell">{player?.game}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
</details>
