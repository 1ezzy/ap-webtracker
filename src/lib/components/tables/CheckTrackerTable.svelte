<script lang="ts">
	import type { Item } from 'archipelago.js';
	import type { Connection } from '$lib/clients/connection.svelte';
	import Search from '@lucide/svelte/icons/search';
	import Eye from '@lucide/svelte/icons/eye';
	import EyeOff from '@lucide/svelte/icons/eye-off';

	let {
		checks,
		activeConnection,
		searchString,
		subviewTitle
	}: {
		checks: Item[];
		activeConnection: Connection;
		searchString: string;
		subviewTitle: string;
	} = $props();

	let activeConnectionSlotName = $derived(activeConnection.slotName);

	let filteredChecks = $derived.by(() => {
		let allChecksWithHinitedChecksMapped = checks.map((check) => {
			return { hinted: activeConnection.hintedRemainingItems.includes(check), item: check };
		});

		if (hideUnhinted) {
			allChecksWithHinitedChecksMapped = [
				...allChecksWithHinitedChecksMapped.filter((check) => check.hinted === true)
			];
		}

		if (!searchString) {
			return allChecksWithHinitedChecksMapped;
		}

		return allChecksWithHinitedChecksMapped.filter(
			(check) =>
				check.item.locationName.toLowerCase().includes(searchString.toLowerCase()) ||
				check.item.name.toLowerCase().includes(searchString.toLowerCase())
		);
	});

	let hideUnhinted = $state(true);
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
		<button
			class="btn w-full border-2 btn-outline btn-primary md:w-fit"
			onclick={() => {
				hideUnhinted = !hideUnhinted;
			}}
		>
			{#if hideUnhinted}
				<Eye></Eye>
			{:else}
				<EyeOff></EyeOff>
			{/if}
			{hideUnhinted ? 'Show Unhinted' : 'Hide Unhinted'}
		</button>
	</div>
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
</div>
