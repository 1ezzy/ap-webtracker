<script lang="ts">
	let { notationNums }: { notationNums: number[] } = $props();
</script>

<div
	class={[
		'pointer-events-none absolute top-0 right-0 h-full w-full p-2',
		'grid grid-cols-3 grid-rows-3 text-center text-fluid-sm'
	]}
>
	{#each notationNums as num (num)}
		<div
			class="h-full w-full text-secondary"
			style:grid-column-start={num % 3 === 0 ? 3 : num % 3}
			style:grid-row-start={Math.ceil(num / 3)}
		>
			{num}
		</div>
	{/each}
</div>
