import { localStorageStore } from '$lib/stores/local-storage.svelte';

export class ViewConfigurationStore {
	toggledViewIndexStore = localStorageStore('toggled-view-index', 0);

	activeConnectionIndex = $state<number>(0);

	#viewIndex = $state<number>(0);

	get viewIndex() {
		return this.#viewIndex;
	}

	set viewIndex(viewIndex: number) {
		this.#viewIndex = viewIndex;
		this.toggledViewIndexStore.value = viewIndex;
	}
}

export const viewConfigurationStore = new ViewConfigurationStore();
