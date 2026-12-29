<script lang="ts">
	let {
		handleCellClicked,
		cellValue = $bindable(),
		cellActive
	}: {
		handleCellClicked: (event: MouseEvent) => void;
		cellValue: string;
		cellActive: boolean;
	} = $props();
</script>

<div class={['aspect-square h-full w-full', 'flex items-center justify-center']}>
	{#if cellValue && !isNaN(Number(cellValue)) && Number(cellValue) !== 0}
		<button
			class={[
				'aspect-square h-1/2 w-1/2 p-4',
				'flex items-center justify-center',
				'cursor-pointer rounded-full border-4',
				{ 'border-white': !cellActive },
				{ 'text-white': !cellActive },
				{ 'border-success': cellActive },
				{ 'text-success': cellActive }
			]}
			onclick={(event) => {
				handleCellClicked(event);
			}}
		>
			{cellValue}
		</button>
	{:else}
		{#if cellValue === '|'}
			<div class="flex h-full w-1 bg-white"></div>
		{:else if cellValue === '$'}
			<div class="flex h-full w-full items-center justify-center gap-2">
				<div class="flex h-full w-1 bg-white"></div>
				<div class="flex h-full w-1 bg-white"></div>
			</div>
		{:else if cellValue === '-'}
			<div class="flex h-1 w-full bg-white"></div>
		{:else if cellValue === '='}
			<div class="flex h-full w-full flex-col items-center justify-center gap-2">
				<div class="flex h-1 w-full bg-white"></div>
				<div class="flex h-1 w-full bg-white"></div>
			</div>
		{:else}
			<div class="status bg-white"></div>
		{/if}
	{/if}
</div>
