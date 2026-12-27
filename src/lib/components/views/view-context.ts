import { createContext } from 'svelte';

interface ViewConfiguration {
	viewIndex: number;
	activeConnectionIndex: number;
}

export const [getUserContext, setUserContext] = createContext<ViewConfiguration>();
