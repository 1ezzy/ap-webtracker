import { connectionManager } from '$lib/clients/connection-manager.svelte';
import { defaultRoom, type MockRoom } from './fixtures/room';
import { MockArchipelagoServer } from './server/mock-archipelago-server';
import { interceptWebSocket } from './server/mock-web-socket';

const MOCK_HOST = 'mock.local';
const MOCK_PORT = 38281;

// Starts the mock Archipelago server and connects to it as the room's first player. Add `?login` to
// the page URL to skip connecting and start on the connection form instead.
export const enableMocks = (room: MockRoom = defaultRoom) => {
	interceptWebSocket(MOCK_HOST, new MockArchipelagoServer(room));

	const slotNames = room.players.map((player) => player.name);
	console.info(
		`[mocks] Mock server running at ${MOCK_HOST}:${MOCK_PORT}. Slots: ${slotNames.join(', ')}`
	);

	if (!new URLSearchParams(location.search).has('login')) {
		connectionManager
			.createInitialConnection(`${MOCK_HOST}:${MOCK_PORT}`, slotNames[0], room.password)
			.catch(console.error);
	}
};
