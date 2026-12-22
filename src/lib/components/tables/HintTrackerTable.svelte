<script lang="ts">
	import type { TableItem } from '$lib/types/table-item.types';
	import type { Hint } from 'archipelago.js';
	import Search from '@lucide/svelte/icons/search';

	let {
		items,
		activeSlotName,
		searchString,
		subviewTitle
	}: {
		items: TableItem<Hint>[];
		activeSlotName: string;
		searchString: string;
		subviewTitle: string;
	} = $props();

	let filteredItems = $derived.by(() => {
		if (!searchString) {
			return items;
		}

		return items.filter(
			(items) =>
				items.item.item.name.toLowerCase().includes(searchString.toLowerCase()) ||
				items.item.item.locationName.toLowerCase().includes(searchString.toLowerCase())
		);
	});
</script>

<div class="grid h-full grid-rows-[min-content_minmax(0,1fr)] gap-4 md:gap-2 2xl:gap-4">
	<div class="flex flex-col items-center gap-4 py-1 md:flex-row md:gap-2 2xl:gap-4">
		<label class="input w-full md:w-1/3">
			<Search width="16" height="16" class="text-base-content/20"></Search>
			<input
				type="search"
				required
				placeholder={`Search ${subviewTitle.toLowerCase()}`}
				bind:value={searchString}
			/>
		</label>
	</div>
	<div class="flex min-h-0 flex-1 flex-col overflow-x-scroll">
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
					{#each filteredItems as tableItem (tableItem.item)}
						{#if tableItem.visible === true}
							<tr class="md:h-8">
								<td
									class={[
										'table-cell min-w-fit text-nowrap',
										{ 'text-green-500': tableItem.item.item.receiver.name === activeSlotName },
										{ 'text-white': tableItem.item.item.receiver.name !== activeSlotName }
									]}
								>
									{tableItem.item.item.receiver.name}
								</td>
								<td class="table-cell min-w-48 text-yellow-500">{tableItem.item.item.name}</td>
								<td
									class={[
										'table-cell min-w-fit text-nowrap',
										{ 'text-green-500': tableItem.item.item.sender.name === activeSlotName },
										{ 'text-white': tableItem.item.item.sender.name !== activeSlotName }
									]}
								>
									{tableItem.item.item.sender.name}
								</td>
								<td class="table-cell min-w-48 text-blue-500">{tableItem.item.item.locationName}</td
								>
								<td
									class={[
										'table-cell min-w-fit text-nowrap',
										{ 'text-green-500': tableItem.item.found },
										{ 'text-red-500': !tableItem.item.found }
									]}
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
</div>
