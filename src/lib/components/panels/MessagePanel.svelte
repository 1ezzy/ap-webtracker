<script lang="ts">
	import { mount } from 'svelte';
	import Messages from '$lib/components/misc/Messages.svelte';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import AppWindowsMacPlus from '@lucide/svelte/icons/app-window-mac-plus';

	import appCssUrl from '../../../routes/app.css?url';

	let { open = $bindable() } = $props();

	const handlePopoutClicked = () => {
		let messageFeed = window.open(
			'',
			'AP Webtracker Message Feed',
			'popup,width=800,height=1200,left=64,top=64'
		);

		if (!messageFeed) {
			return;
		}

		const document = messageFeed.document;
		document.title = 'AP Webtracker Message Feed';

		const link = document.createElement('link');
		link.rel = 'stylesheet';
		link.href = new URL(appCssUrl, location.href).href;
		document.head.appendChild(link);

		document.documentElement.setAttribute('data-theme', 'archipelago');

		link.onload = () => mount(Messages, { target: document.documentElement });
		document.documentElement.style.padding = '16px';
	};
</script>

<details
	bind:open
	class={[
		'relative flex w-full flex-col max-lg:max-h-150 lg:h-full lg:min-h-0',
		'details-content:flex details-content:min-h-0 details-content:flex-1 details-content:flex-col',
		{ 'h-150': open }
	]}
>
	<div class="absolute top-14 right-2 hidden md:block">
		<div class="tooltip tooltip-bottom w-fit tooltip-success" data-tip="Open Feed in New Window">
			<button class="btn btn-square btn-xs" onclick={handlePopoutClicked}>
				<AppWindowsMacPlus width="16" height="16"></AppWindowsMacPlus>
			</button>
		</div>
	</div>
	<summary class="flex h-fit w-full cursor-pointer items-center justify-between md:mb-4">
		<h2 class="flex items-center gap-2 text-fluid-base md:text-fluid-lg">Multiworld Messages</h2>
		<ChevronDown class={['icon icon-md transition duration-300', open ? '-scale-y-100' : '']}
		></ChevronDown>
	</summary>
	<Messages></Messages>
</details>
