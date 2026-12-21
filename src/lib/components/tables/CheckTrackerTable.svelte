<script lang="ts">
	import type { Item } from 'archipelago.js';

	let {
		checks,
		activeSlotName,
		searchString
	}: { checks: Item[]; activeSlotName: string; searchString: string | undefined } = $props();

	let filteredChecks = $derived.by(() => {
		if (!searchString) {
			return checks;
		}

		return checks.filter(
			(check) =>
				check.locationName.toLowerCase().includes(searchString.toLowerCase()) ||
				check.name.toLowerCase().includes(searchString.toLowerCase())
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
					<th class="table-cell w-1/4">Receiving Player</th>
					<th class="table-cell w-1/4">Received Item</th>
					<th class="table-cell w-1/4">Location Name (Check)</th>
					<th class="table-cell w-1/4">Receiving Game</th>
				</tr>
			</thead>
			<tbody>
				{#each filteredChecks as check (check.locationId)}
					<tr class="md:h-8">
						<td
							class={[
								'table-cell min-w-fit text-nowrap',
								{ 'text-green-500': check.receiver.name === activeSlotName },
								{ 'text-white': check.receiver.name !== activeSlotName }
							]}
						>
							{check.receiver}
						</td>
						<td
							class={[
								'table-cell min-w-48',
								{ 'text-white': !check.progression && !check.useful && !check.trap },
								{ 'text-green-500': check.progression },
								{ 'text-yellow-500': check.useful },
								{ 'text-red-500': check.trap }
							]}
						>
							{check.name}
						</td>
						<td class="table-cell min-w-48 text-blue-500">
							{check.locationName}
						</td>
						<td class="table-cell min-w-fit text-nowrap text-white">
							{check.game}
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</div>
