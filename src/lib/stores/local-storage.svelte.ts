import { browser } from '$app/environment';

// sample store code derived from Joy of Code YouTube video
// https://www.youtube.com/watch?v=HnNgkwHZIII
export class LocalStorageStore<T> {
	key = '';
	value = $state<T>() as T;

	constructor(key: string, value: T) {
		this.key = key;
		this.value = value;

		if (browser) {
			const item = localStorage.getItem(this.key);
			if (item) {
				this.value = this.deserialize(item);
			}
		}

		$effect.root(() => {
			$effect(() => {
				localStorage.setItem(this.key, this.serialize(this.value));
			});
		});
	}

	serialize(value: T): string {
		return JSON.stringify(value);
	}

	deserialize(item: string): T {
		return JSON.parse(item);
	}
}

export function localStorageStore<T>(key: string, value: T) {
	return new LocalStorageStore(key, value);
}
