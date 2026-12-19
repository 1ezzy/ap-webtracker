<script lang="ts">
	import logo from '$lib/assets/images/archipelago-logo.webp';
	import GithubIcon from '$lib/components/icons/GithubIcon.svelte';

	import './app.css';

	let { children } = $props();
</script>

<svelte:head>
	<title>AP Webtracker</title>
	<meta
		name="AP Webtracker"
		content="Web-based tracker for the Archipelago multi-game randomizer"
	/>
</svelte:head>

<!-- DESKTOP VIEW -->
<div
	class={['bg-surface grid-rows-[min-content_1fr] text-white', 'hidden h-screen w-full md:grid']}
>
	<header class="flex h-fit w-full flex-row justify-between">
		<div
			class={[
				'flex w-fit flex-row items-center justify-center gap-4',
				'px-6 py-4 2xl:px-12 2xl:py-8'
			]}
		>
			<img class="aspect-square h-8 w-fit" src={logo} alt="Archipelago Logo" />
			<h1 class="text-fluid-lg">Archipelago Webtracker</h1>
		</div>
		<div class={['flex w-fit flex-row items-start justify-center gap-4', 'p-2 2xl:p-4']}>
			<a href="https://github.com/1ezzy">
				<GithubIcon></GithubIcon>
			</a>
		</div>
	</header>
	<main
		class={['flex h-full min-h-0 flex-1 flex-col', 'px-8 py-8 pt-4 2xl:px-16 2xl:py-16 2xl:pt-8']}
	>
		{@render children()}
	</main>
</div>

<!-- MOBILE VIEW -->
<div
	class={[
		'bg-surface grid-rows-[min-content_1fr] text-white',
		'grid h-full min-h-screen w-full md:hidden'
	]}
>
	<header class="flex h-fit w-full flex-row justify-center gap-4 px-8 py-4">
		<img class="aspect-square h-8 w-fit" src={logo} alt="Archipelago Logo" />
		<h1 class="text-fluid-lg">Archipelago Webtracker</h1>
	</header>
	<main class={['my-auto flex h-full flex-1 flex-col', 'px-8 py-8 pt-4']}>
		{@render children()}
	</main>
</div>
