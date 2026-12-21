<script lang="ts">
	import type { Item } from 'archipelago.js';
	import type { Connection } from '$lib/clients/connection.svelte';

	let {
		checks,
		activeConnection,
		searchString
	}: {
		checks: Item[];
		activeConnection: Connection;
		searchString: string | undefined;
	} = $props();

	let activeConnectionSlotName = $derived(activeConnection.slotName);

	let filteredChecks = $derived.by(() => {
		let allChecksWithHinitedChecksMapped = checks.map((check) => {
			return { hinted: activeConnection.hintedRemainingItems.includes(check), item: check };
			// return { hinted: true, item: check };
		});
		if (!searchString) {
			return allChecksWithHinitedChecksMapped;
		}

		return allChecksWithHinitedChecksMapped.filter(
			(check) =>
				check.item.locationName.toLowerCase().includes(searchString.toLowerCase()) ||
				check.item.name.toLowerCase().includes(searchString.toLowerCase())
		);
	});
</script>

<div class="flex min-h-0 flex-1 flex-col overflow-x-scroll">
	<div
		class="min-h-0 flex-1 overflow-y-auto rounded-box border border-base-content/5 bg-base-100 text-fluid-xs"
	>
		<table class="table w-full table-sm md:table-md">
			<thead class="bg-primary text-primary-content">
				<tr class="md:h-12">
					<th class="table-cell w-1/4">Location Name (Check)</th>
					<th class="table-cell w-1/4">Received Item</th>
					<th class="table-cell w-1/4">Receiving Player</th>
					<th class="table-cell w-1/4">Receiving Game</th>
				</tr>
			</thead>
			<tbody>
				{#each filteredChecks as check (check.item.locationId)}
					<tr class="md:h-8">
						<td class="table-cell min-w-48 text-blue-500">
							{check.item.locationName}
						</td>
						<td
							class={[
								'table-cell min-w-48',
								{
									'text-white':
										!check.hinted ||
										(!check.item.progression && !check.item.useful && !check.item.trap)
								},
								{ 'text-green-500': check.hinted && check.item.progression },
								{ 'text-yellow-500': check.hinted && check.item.useful },
								{ 'text-red-500': check.hinted && check.item.trap }
							]}
						>
							{check.hinted ? check.item.name : 'Hint to see item'}
						</td>
						<td
							class={[
								'table-cell min-w-fit text-nowrap',
								{
									'text-white':
										!check.hinted || check.item.receiver.name !== activeConnectionSlotName
								},
								{
									'text-green-500':
										check.hinted && check.item.receiver.name === activeConnectionSlotName
								}
							]}
						>
							{check.hinted ? check.item.receiver : 'Hint to see receiver'}
						</td>
						<td class="table-cell min-w-fit text-nowrap text-white">
							{check.hinted ? check.item.game : 'Hint to see receiving game'}
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</div>
