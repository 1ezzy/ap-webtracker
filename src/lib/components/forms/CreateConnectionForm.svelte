<script lang="ts">
	import { connectionManager } from '$lib/clients/connection-manager.svelte';
	import GithubIcon from '$lib/components/icons/GithubIcon.svelte';
	import {
		connectionSchema,
		emptyConnectionValues,
		type ConnectionDetails,
		type ConnectionFormErrors,
		type ConnectionFormValues
	} from '$lib/schemas/connection';
	import { z } from 'zod';

	let {
		values = $bindable(emptyConnectionValues())
	}: {
		values?: ConnectionFormValues;
	} = $props();

	let errors = $state<ConnectionFormErrors>({});

	const onSubmit = (event: SubmitEvent) => {
		console.log('test');
		event.preventDefault();

		const result = connectionSchema.safeParse(values);
		if (!result.success) {
			errors = z.flattenError(result.error).fieldErrors;
			console.log(errors);
			return;
		}

		errors = {};
		console.log('test 2');
		connectClientToServer(result.data);
	};

	const connectClientToServer = async ({
		hostName,
		portNum,
		password,
		slotName
	}: ConnectionDetails) => {
		await connectionManager
			.createInitialConnection(`${hostName}:${portNum}`, slotName, password)
			.then(() => console.log('Connected to the Archipelago server!'))
			.catch(console.error);
	};
</script>

{#snippet buttons()}
	<div class="grid grid-cols-[1fr_min-content] gap-4">
		<button class="btn w-full btn-lg btn-success" type="submit">Connect to Server</button>
		<a href="https://github.com/1ezzy">
			<button class="btn btn-square bg-black btn-lg"><GithubIcon /></button>
		</a>
	</div>
{/snippet}

{#snippet connectionInput(
	label: string,
	type: string,
	id: keyof ConnectionFormValues,
	placeholder: string,
	optional?: boolean
)}
	<fieldset class="fieldset w-full">
		<legend class="fieldset-legend">{label}</legend>
		<input
			{id}
			name={id}
			bind:value={values[id]}
			required={!optional}
			{placeholder}
			{type}
			class="input w-full"
		/>
		{#if optional}
			<p class="label">Optional</p>
		{/if}
		{#if errors[id]}
			{#if errors[id]?.length > 0}
				<div class="validator-hint hidden">{errors[id][0]}</div>
			{/if}
		{/if}
	</fieldset>
{/snippet}

<div class="card h-full w-full bg-secondary">
	<form class=" grid-rows-auto card-body grid gap-16 px-16 py-8" novalidate onsubmit={onSubmit}>
		<div class="grid grid-rows-4 items-center justify-items-center gap-4">
			{@render connectionInput('Host Name', 'text', 'hostName', 'archipelago.gg')}
			{@render connectionInput('Port Number', 'text', 'portNum', '38281')}
			{@render connectionInput('Password', 'password', 'password', '<your server password>', true)}
			{@render connectionInput('Slot Name', 'text', 'slotName', '<your slot name>')}
		</div>
		{#if buttons}
			{@render buttons()}
		{/if}
	</form>
</div>
