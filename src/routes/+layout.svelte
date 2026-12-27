<script lang="ts">
	import Header from '$lib/components/misc/Header.svelte';
	import { setUserContext } from '$lib/components/views/view-context';

	import './app.css';

	let { children } = $props();

	let viewConfiguration = $state({ activeConnectionIndex: 0, viewIndex: 0 });
	setUserContext(viewConfiguration);
</script>

<svelte:head>
	<title>AP Webtracker</title>
	<meta
		name="AP Webtracker"
		content="Web-based tracker for the Archipelago multi-game randomizer"
	/>
</svelte:head>

<div
	class={[
		'bg-surface grid-rows-[min-content_1fr] text-white',
		'grid w-full',
		'h-full max-lg:min-h-screen lg:h-screen'
	]}
>
	<Header></Header>
	<main
		class={[
			'flex h-full flex-1 flex-col',
			'overflow-y-scroll max-lg:overflow-x-hidden max-md:my-auto md:min-h-0',
			'px-8 py-8 pt-4 2xl:px-16 2xl:py-16 2xl:pt-8'
		]}
	>
		{@render children()}
	</main>
</div>
