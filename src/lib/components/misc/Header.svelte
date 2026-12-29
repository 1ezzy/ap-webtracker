<script lang="ts">
	import { connectionManager } from '$lib/clients/connection-manager.svelte';
	import { viewConfigurationStore } from '$lib/stores/view-configuration-store.svelte';
	import logo from '$lib/assets/images/archipelago-logo.webp';
	import GithubIcon from '$lib/components/icons/GithubIcon.svelte';
	import { ArrowRight } from '@lucide/svelte';

	let isClientConnected = $derived(connectionManager.connected);
	let viewConfiguration = viewConfigurationStore;

	const animateViewTransition = (): Promise<void> | void => {
		if (!document.startViewTransition) return;

		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
			});
		});
	};
</script>

<!-- DESKTOP HEADER -->
<header class="hidden h-fit w-full flex-row justify-between md:flex">
	<div class={['flex w-fit gap-8', 'px-6 py-4 2xl:px-12 2xl:py-8']}>
		<div class={['flex flex-row items-center justify-center gap-4']}>
			<img class="aspect-square h-8 w-fit" src={logo} alt="Archipelago Logo" />
			<h1 class="text-fluid-lg">Archipelago Webtracker</h1>
		</div>
		{#if isClientConnected}
			<div class="hidden items-center gap-2 lg:flex xl:flex">
				<span
					class="badge flex animate-[pulse_5s_cubic-bezier(0.4,0,0.6,1)_infinite] items-center gap-1 badge-neutral"
				>
					<span class="text-green-500">New!</span>
					Toggle View
					<ArrowRight class="h-4 w-4"></ArrowRight>
				</span>
				<div class="tabs-box tabs p-0">
					<input
						type="radio"
						name="view-selection-tabs"
						class="tab [--tab-bg:var(--color-primary)]"
						aria-label="Webtracker"
						checked={viewConfiguration.viewIndex === 0}
						onclick={async () => {
							await animateViewTransition();
							viewConfiguration.viewIndex = 0;
						}}
					/>
					<input
						type="radio"
						name="view-selection-tabs"
						class="tab [--tab-bg:var(--color-primary)]"
						aria-label="Hint Games"
						checked={viewConfiguration.viewIndex === 1}
						onclick={async () => {
							await animateViewTransition();
							viewConfiguration.viewIndex = 1;
						}}
					/>
				</div>
			</div>
		{/if}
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
