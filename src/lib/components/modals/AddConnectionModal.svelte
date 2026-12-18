<!-- <script lang="ts">
	import { connectionManager } from '$lib/clients/connection-manager.svelte';
	import AddConnectionForm from '$lib/components/forms/AddConnectionForm.svelte';

	const { isOpen, close } = $props();

	let slotName = $state<string | null>(null);
	let connecting = $state(false);

	const title = 'Add New Connection';
</script>

{#snippet body()}
	{#if connecting}
		<div class="my-auto flex flex-col items-center justify-center gap-2">
			<span class="bg-linear-to-r from-white to-primary bg-clip-text text-transparent">
				Connecting to the server...
			</span>
			<span class="loader"></span>
		</div>
	{:else}
		<div class="panel bg-secondary-500 h-full">
			<div class="bg-secondary-400 h-full w-full rounded-2xl">
				<AddConnectionForm bind:slotName></AddConnectionForm>
			</div>
		</div>
	{/if}
{/snippet}

{#snippet actions()}
	<button
		class="button button-lg button-success"
		onclick={async () => {
			if (!slotName) return;

			connecting = true;
			await connectionManager.addConnection(slotName).then((result) => {
				connecting = false;

				if (result.connected) {
					close();
				}
			});
		}}
	>
		Connect to Server
	</button>
{/snippet} -->
