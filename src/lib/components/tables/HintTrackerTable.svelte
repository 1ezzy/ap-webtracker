<script lang="ts">
	import type { TableItem } from '$lib/types/table-item.types';
	import type { Hint } from 'archipelago.js';

	let { items, activeSlotName }: { items: TableItem<Hint>[]; activeSlotName: string } = $props();
</script>

<div class="mt-4 flex min-h-0 flex-1 flex-col overflow-x-scroll">
	<div
		class="min-h-0 flex-1 overflow-y-auto rounded-box border border-base-content/5 bg-base-100 text-fluid-xs"
	>
		<table class="table w-full table-sm md:table-md">
			<thead class="bg-primary text-primary-content">
				<tr class="md:h-12">
					<th class="table-cell w-1/5">Receiving Player</th>
					<th class="table-cell w-1/5">Item Name</th>
					<th class="table-cell w-1/5">Finding Player</th>
					<th class="table-cell w-1/5">Location Name</th>
					<th class="table-cell w-1/5">Found?</th>
				</tr>
			</thead>
			<tbody>
				{#each items as tableItem (tableItem.item)}
					{#if tableItem.visible === true}
						<tr class="md:h-8">
							<td
								class="table-cell min-w-fit text-nowrap"
								class:text-green-500={tableItem.item.item.receiver.name === activeSlotName}
								class:text-white={tableItem.item.item.receiver.name !== activeSlotName}
							>
								{tableItem.item.item.receiver.name}
							</td>
							<td class="table-cell min-w-48 text-yellow-500">{tableItem.item.item.name}</td>
							<td
								class="table-cell min-w-fit text-nowrap"
								class:text-green-500={tableItem.item.item.sender.name === activeSlotName}
								class:text-white={tableItem.item.item.sender.name !== activeSlotName}
							>
								{tableItem.item.item.sender.name}
							</td>
							<td class="table-cell min-w-48 text-blue-500">{tableItem.item.item.locationName}</td>
							<td
								class="table-cell min-w-fit text-nowrap"
								class:text-green-500={tableItem.item.found}
								class:text-red-500={!tableItem.item.found}
							>
								{tableItem.item.found ? 'Found' : 'Not Found'}
							</td>
						</tr>
					{/if}
				{/each}
			</tbody>
		</table>
	</div>
</div>
