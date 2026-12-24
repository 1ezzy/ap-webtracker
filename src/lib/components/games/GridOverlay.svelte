<script lang="ts">
	let { rows, cols }: { rows: number | undefined; cols: number | undefined } = $props();
</script>

{#if rows && cols}
	<div
		class={[
			'pointer-events-none absolute h-full w-full',
			'grid grid-cols-(--gridCols) grid-rows-(--gridRows)',
			'border-2 border-black'
		]}
		style:--gridRows={`repeat(${rows},minmax(0, 1fr))`}
		style:--gridCols={`repeat(${cols},minmax(0, 1fr))`}
	>
		{#each { length: rows }, i}
			{#each { length: cols }, j}
				<div class={['inset-ring-2 inset-ring-black']}></div>
			{/each}
		{/each}
	</div>
{/if}
