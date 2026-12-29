import { localStorageStore } from '$lib/stores/local-storage.svelte';

export class ViewConfigurationStore {
	toggledViewIndexStore = localStorageStore('toggled-view-index', 0);

	activeConnectionIndex = $state<number>(0);

	viewIndex = $state<number>(0);

	constructor() {
		$effect.root(() => {
			$effect(() => {
				this.viewIndex = this.toggledViewIndexStore.value;
			});
		});
	}
}

export const viewConfigurationStore = new ViewConfigurationStore();
