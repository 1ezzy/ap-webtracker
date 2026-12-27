<script lang="ts">
	import { getUserContext } from '$lib/components/views/view-context';
	import GamesSubview from '$lib/components/views/GamesSubview.svelte';
	import WebtrackerSubview from '$lib/components/views/WebtrackerSubview.svelte';

	let viewConfiguration = $state(getUserContext());
	let viewIndex = $derived(viewConfiguration.viewIndex);
</script>

{#if viewIndex === 0}
	<WebtrackerSubview></WebtrackerSubview>
{:else if viewIndex === 1}
	<GamesSubview></GamesSubview>
{/if}
