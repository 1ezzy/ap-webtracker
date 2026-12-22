import { Client, Item } from 'archipelago.js';
import type {
	Hint,
	ItemsManager,
	MessageManager,
	MessageNode,
	RoomStateManager,
	SocketManager
} from 'archipelago.js';
import { SvelteSet } from 'svelte/reactivity';

let nextConnectionId = 0;

export type MessageListener = (connection: Connection, text: string, nodes: MessageNode[]) => void;

export class Connection {
	readonly id = `connection-${nextConnectionId++}`;
	readonly client = $state<Client>(new Client());
	readonly slotName = $state<string>('');

	// managers from the instance of the client
	socketManager = $derived<SocketManager>(this.client.socket);
	messageManager = $derived<MessageManager>(this.client.messages);
	roomStateManager = $derived<RoomStateManager>(this.client.room);
	itemsManager = $derived<ItemsManager>(this.client.items);

	// single slot connection status
	connected = $state(false);
	connecting = $state(false);
	error = $state<string | null>(null);

	// single slot game-specific information
	gameName = $state<string>(this.client.game);
	remainingItems = $state<Item[]>([]);
	remainingHintedItems = $derived(
		this.remainingItems.filter((item) => {
			return this.hints.map((hint) => hint.item.locationId).includes(item.locationId);
		})
	);

	// single slot slot-specific information
	checksTotal = $state<number>(0);
	numChecksObtained = $state<number>(0);
	hints = $state<Hint[]>([]);
	hintCost = $state<number>(0);
	hintPoints = $state<number>(0);

	get slotId() {
		return this.connected ? this.client.players.self.slot : null;
	}

	constructor(slotName: string, onMessage: MessageListener) {
		this.slotName = slotName;

		// messages received by the socket manager
		this.socketManager.on('connected', (packet) => {
			this.connected = true;

			this.numChecksObtained = packet.checked_locations.length;
			this.checksTotal = packet.missing_locations.length + packet.checked_locations.length;
		});
		this.socketManager.on('disconnected', () => {
			this.connected = false;
		});

		// messages received by the message manager
		this.messageManager.on('message', (text, nodes) => onMessage(this, text, nodes));

		// messages received by the room manager
		const syncRoomState = () => {
			this.numChecksObtained = this.roomStateManager.checkedLocations.length;
			this.hintPoints = this.roomStateManager.hintPoints;
			this.hintCost = this.roomStateManager.hintCost;

			const missingItems = new SvelteSet(this.roomStateManager.missingLocations);
			this.remainingItems = this.remainingItems?.filter((item) =>
				missingItems.has(item.locationId)
			);
		};
		this.roomStateManager.on('locationsChecked', syncRoomState);
		this.roomStateManager.on('hintPointsUpdated', syncRoomState);
		this.roomStateManager.on('hintCostUpdated', syncRoomState);

		// messages received by the item state manager
		const syncHints = () => {
			this.hints = this.itemsManager.hints;
		};
		this.itemsManager.on('hintsInitialized', syncHints);
		this.itemsManager.on('hintReceived', syncHints);
		this.itemsManager.on('hintFound', syncHints);
	}

	async connect(url: string, password?: string) {
		if (this.connecting || this.connected) {
			return;
		}

		this.connecting = true;
		this.error = null;
		try {
			await this.client.login(url, this.slotName, undefined, { password, tags: ['AP Webtracker'] });
		} catch (err) {
			this.error = err instanceof Error ? err.message : 'Failed to connect';
			throw err;
		} finally {
			this.connecting = false;

			this.gameName = this.client.game;
			this.remainingItems = await this.client.scout(this.roomStateManager?.missingLocations);
		}
	}

	disconnect() {
		this.client.socket.disconnect();
	}

	// scouts a location in the multiworld from the list
	// of missing locations and creates a hint for it
	async hintLocations(locationsIds: number[]) {
		await this.client.scout(locationsIds, 1);
	}

	// generates a random list of unhinted locations IDs
	generateRandomUnhintedLocations(locationCount: number) {
		const remainingUnhintedItems = this.remainingItems.filter(
			(item) => !this.remainingHintedItems.includes(item)
		);

		const locations: number[] = [];
		for (let i = 0; i < locationCount; i++) {
			while (!locations[i]) {
				const newRandomInt = Math.floor(Math.random() * remainingUnhintedItems.length);
				if (!locations.includes(newRandomInt)) {
					locations.push(remainingUnhintedItems[newRandomInt].locationId);
				}
			}
		}
		return locations;
	}
}
