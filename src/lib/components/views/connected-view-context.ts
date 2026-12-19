import { createContext } from 'svelte';

interface ConnectedViewConfiguration {
	activeGameIndex: number;
}

export const [getUserContext, setUserContext] = createContext<ConnectedViewConfiguration>();