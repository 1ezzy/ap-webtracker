<script lang="ts">
	import logo from '$lib/assets/images/archipelago-logo.webp';
	import GithubIcon from '$lib/components/icons/GithubIcon.svelte';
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

<!-- DESKTOP VIEW -->
<div
	class={[
		'bg-surface grid-rows-[min-content_1fr] text-white',
		'grid w-full',
		'h-full max-lg:min-h-screen lg:h-screen'
	]}
>
	<!-- DESKTOP HEADER -->
	<header class="hidden h-fit w-full flex-row justify-between md:flex">
		<div class={['flex w-fit gap-8', 'px-6 py-4 2xl:px-12 2xl:py-8']}>
			<div class={['flex flex-row items-center justify-center gap-4']}>
				<img class="aspect-square h-8 w-fit" src={logo} alt="Archipelago Logo" />
				<h1 class="text-fluid-lg">Archipelago Webtracker</h1>
			</div>
			<div class="tabs-box tabs p-0">
				<input
					type="radio"
					name="view-selection-tabs"
					class="tab [--tab-bg:var(--color-primary)]"
					aria-label="Webtracker"
					checked
					onclick={() => {
						viewConfiguration.viewIndex = 0;
					}}
				/>
				<input
					type="radio"
					name="view-selection-tabs"
					class="tab [--tab-bg:var(--color-primary)]"
					aria-label="Hint Games"
					onclick={() => {
						viewConfiguration.viewIndex = 1;
					}}
				/>
			</div>
		</div>
		<div class={['flex w-fit flex-row items-start justify-center gap-4', 'p-2 2xl:p-4']}>
			<a href="https://github.com/1ezzy">
				<GithubIcon></GithubIcon>
			</a>
		</div>
	</header>

	<!-- MOBILE HEADER -->
	<header class="flex h-fit w-full flex-row justify-center gap-4 px-8 py-4 md:hidden">
		<img class="aspect-square h-8 w-fit" src={logo} alt="Archipelago Logo" />
		<h1 class="text-fluid-lg">Archipelago Webtracker</h1>
	</header>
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
