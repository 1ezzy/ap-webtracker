<script lang="ts">
	let {
		rows,
		cols,
		gameGridOffsetColor
	}: { rows: number | undefined; cols: number | undefined; gameGridOffsetColor?: string } =
		$props();

	const getCellInset = (i: number, j: number): string => {
		let shadowString = [];

		if (j % 3 === 0) {
			shadowString.push(`inset 2px 0px var(--color-black)`);
		} else if (j % 3 === 2) {
			shadowString.push('inset -2px 0px var(--color-black)');
		}

		if (i % 3 === 0) {
			shadowString.push(
				`inset 0px 2px var(--color-black), inset 0px -2px var(--color-grid-offset)`
			);
		} else if (i % 3 === 2) {
			shadowString.push(
				'inset 0px -2px var(--color-black), inset 0px 2px var(--color-grid-offset)'
			);
		} else {
			shadowString.push(
				'inset 0px 2px var(--color-grid-offset), inset 0px -2px var(--color-grid-offset)'
			);
		}

		if (j % 3 === 0) {
			shadowString.push(
				'inset 2px 0px var(--color-black), inset -2px 0px var(--color-grid-offset)'
			);
		} else if (j % 3 === 2) {
			shadowString.push(
				'inset -2px 0px var(--color-black), inset 2px 0px var(--color-grid-offset)'
			);
		} else {
			shadowString.push(
				'inset 2px 0px var(--color-grid-offset), inset -2px 0px var(--color-grid-offset)'
			);
		}

		return shadowString.join(', ');
	};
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
		style:--color-grid-offset={`var(--${gameGridOffsetColor})`}
	>
		{#each { length: rows }, i}
			{#each { length: cols }, j}
				<div style:box-shadow={getCellInset(i, j)}></div>
			{/each}
		{/each}
	</div>
{/if}
