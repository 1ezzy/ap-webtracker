import type { ClientInit } from '@sveltejs/kit';

export const init: ClientInit = async () => {
	// the mode is replaced at build time, so regular builds don't include any of the mock code
	if (import.meta.env.MODE === 'mock') {
		const { enableMocks } = await import('$lib/mocks');
		enableMocks();
	}
};
