import { createContext } from 'svelte';

interface ConnectedViewConfiguration {
	activeConnectionIndex: number;
}

export const [getUserContext, setUserContext] = createContext<ConnectedViewConfiguration>();
