<script lang="ts">
	import { connectionManager } from '$lib/clients/connection-manager.svelte';
	import type { Connection } from '$lib/clients/connection.svelte';
	import { mapMessageWithColors } from '$lib/messages/color-message';
	import { parseChatInput } from '$lib/messages/parse-chat-input';
	import Send from '@lucide/svelte/icons/send';

	let messages = $derived(connectionManager.feed);
	let connectedPlayers = $derived(connectionManager.connectedPlayers);

	let scroller = $state<HTMLDivElement>();
	let pinned = true;

	let message = $state('');
	let selectedSlot = $state<number>();

	let chatSlotDropdown = $state<HTMLDetailsElement>();

	const handleScroll = () => {
		if (!scroller) {
			return;
		}
		pinned = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 24;
	};

	$effect(() => {
		const lastMessage = messages.at(-1);
		if (lastMessage && scroller && pinned) scroller.scrollTop = scroller.scrollHeight;
	});

	const onMessageSubmit = async (event: SubmitEvent) => {
		event.preventDefault();
		if (!selectedSlot) {
			return;
		}

		const parsed = parseChatInput(message);
		let text: string;

		switch (parsed.type) {
			case 'message':
				text = parsed.text;
				break;
			case 'hint':
				text = `!hint ${parsed.itemName}`;
				break;
			case 'invalid':
				return;
		}

		const connection = connectionManager.getConnectionBySlot(selectedSlot - 1);

		if (!connection) {
			console.log('returning 2!');
			return;
		}

		await sendMessage(connection, text);
	};

	const sendMessage = async (connection: Connection, text: string) => {
		try {
			await connection.client.messages.say(text);
			message = '';
		} catch (err) {
			console.error(err);
		}
	};
</script>

<svelte:window onclick={() => chatSlotDropdown?.removeAttribute('open')} />

<div class="mt-4 flex h-full min-h-0 flex-col gap-2 md:mt-0 2xl:gap-4">
	<div
		bind:this={scroller}
		onscroll={handleScroll}
		class={[
			'h-full overflow-y-auto rounded-lg bg-base-100',
			'flex flex-col gap-2 p-6 pt-2 md:pt-6'
		]}
	>
		{#each messages as message (message.id)}
			<div class="">
				{#each mapMessageWithColors(message.nodes) as coloredNode, i (i)}
					<span class={['font-times', coloredNode.color]}>
						{coloredNode.node.text}
					</span>
				{/each}
			</div>
		{/each}
	</div>
	<div class="flex flex-col gap-1 2xl:gap-2">
		<fieldset class="fieldset">
			<legend class="fieldset-legend">Select Slot for Messaging</legend>
			<details class="dropdown dropdown-top" bind:this={chatSlotDropdown}>
				<summary
					class="btn w-fit border-base-300 bg-base-100"
					onclick={(event) => {
						event.stopPropagation();
						event.preventDefault();
						if (chatSlotDropdown?.hasAttribute('open')) {
							chatSlotDropdown.removeAttribute('open');
						} else {
							chatSlotDropdown?.setAttribute('open', '');
						}
					}}
				>
					{selectedSlot ? connectedPlayers[selectedSlot - 1]?.name : 'Select a Slot'}
				</summary>
				<ul
					class={[
						'dropdown-content menu flex w-64 flex-col gap-2',
						'rounded-md border border-base-300 bg-base-100 shadow-sm'
					]}
				>
					{#each connectedPlayers as player, index (player?.slot)}
						<li class="p-1" value={player?.slot}>
							<button
								class="btn btn-sm"
								class:text-success={selectedSlot === index + 1}
								onclick={() => {
									if (selectedSlot === index + 1) {
										selectedSlot = undefined;
									} else {
										selectedSlot = index + 1;
									}

									chatSlotDropdown?.removeAttribute('open');
								}}
							>
								{player?.name}
							</button>
						</li>
					{/each}
				</ul>
			</details>
		</fieldset>
		<form
			class="grid grid-cols-[auto_min-content] items-center gap-1 2xl:gap-2"
			onsubmit={onMessageSubmit}
		>
			<input
				bind:value={message}
				type="text"
				class="input w-full"
				placeholder="!hint <item name> or type a message"
			/>
			<button
				type="submit"
				class="btn btn-square btn-success"
				class:btn-disabled={!selectedSlot}
				disabled={!selectedSlot}
			>
				<Send></Send>
			</button>
		</form>
	</div>
</div>
