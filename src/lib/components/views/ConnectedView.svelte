<script lang="ts">
	import { viewConfigurationStore } from '$lib/stores/view-configuration-store.svelte';
	import GamesSubview from '$lib/components/views/GamesSubview.svelte';
	import WebtrackerSubview from '$lib/components/views/WebtrackerSubview.svelte';

	let toggledViewIndex = viewConfigurationStore;
	let viewIndex = $derived(toggledViewIndex.viewIndex);
</script>

{viewIndex}
{#if viewIndex === 0}
	<WebtrackerSubview></WebtrackerSubview>
{:else if viewIndex === 1}
	<GamesSubview></GamesSubview>
{/if}
