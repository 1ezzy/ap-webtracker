<script lang="ts">
	import CreateConnectionForm from '$lib/components/forms/CreateConnectionForm.svelte';
	import trees from '$lib/assets/images/trees.png';

	let values = $state({
		hostName: 'archipelago.gg',
		portNum: null,
		password: null,
		slotName: null
	});
</script>

<!-- DESKTOP VIEW -->
<div class="hidden h-full w-full items-center justify-center md:flex">
	<section
		class={[
			'grid w-4/5 grid-cols-1 grid-rows-[min-content_auto] items-center justify-items-center gap-16',
			'xl:grid-cols-2 xl:grid-rows-1 xl:gap-8'
		]}
	>
		<div class="flex max-w-md flex-col gap-8">
			<h2 class="text-center text-fluid-2xl">Connect to an Archipelago Server</h2>
			<img alt="tropical trees" src={trees} />
		</div>
		<CreateConnectionForm bind:values></CreateConnectionForm>
	</section>
</div>

<!-- MOBILE VIEW -->
<div class="flex h-full w-full items-center justify-center md:hidden">
	<section
		class={[
			'grid w-4/5 grid-cols-1 grid-rows-[min-content_auto] items-center justify-items-center gap-8',
			'xl:grid-cols-2 xl:grid-rows-1 xl:gap-8'
		]}
	>
		<div class="flex max-w-md flex-col gap-8">
			<h2 class="text-center text-fluid-xl">Connect to an Archipelago Server</h2>
		</div>
		<CreateConnectionForm bind:values></CreateConnectionForm>
		<img alt="tropical trees" src={trees} />
	</section>
</div>
