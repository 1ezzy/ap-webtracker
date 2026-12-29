import { API, clientStatuses, permissions, slotTypes } from 'archipelago.js';
import type { MockRoom } from '../fixtures/room';
import {
	chatMessage,
	commandResultMessage,
	goalMessage,
	hintMessage,
	itemSendMessage,
	joinMessage,
	partMessage,
	tutorialMessage
} from './messages';
import { createHint, createWorld, type Placement, type Slot, type World } from './world';

const ACTIVITY_INTERVAL_MS = 5000;
const VERSION: API.NetworkVersion = { class: 'Version', major: 0, minor: 6, build: 4 };
const PERMISSIONS: API.PermissionTable = {
	release: permissions.auto,
	collect: permissions.auto,
	remaining: permissions.goal
};

type Deliver = (packets: API.ServerPacket[]) => void;

type Session = {
	deliver: Deliver;
	// undefined until the client has authenticated
	slot?: Slot;
	// data storage keys this client wants to be notified about
	watchedKeys: Set<string>;
};

const hintsKey = (slot: number) => `_read_hints_0_${slot}`;
const statusKey = (slot: number) => `_read_client_status_0_${slot}`;

// In-memory stand-in for an Archipelago server. It speaks the same packets as the real one
// (https://github.com/ArchipelagoMW/Archipelago/blob/main/docs/network%20protocol.md), limited to
// what the webtracker uses. State lasts until the page is reloaded.
export class MockArchipelagoServer {
	private world: World;
	private sessions = new Set<Session>();
	private activityTimer: ReturnType<typeof setInterval> | undefined;

	constructor(private room: MockRoom) {
		this.world = createWorld(room);
	}

	// opens a session for a new client, `deliver` is called with every batch of packets sent to it
	connect(deliver: Deliver) {
		const session: Session = { deliver, watchedKeys: new Set() };
		this.sessions.add(session);
		deliver([this.roomInfo()]);

		return {
			receive: (packets: API.ClientPacket[]) =>
				packets.forEach((packet) => this.handle(session, packet)),
			close: () => this.closeSession(session)
		};
	}

	private handle(session: Session, packet: API.ClientPacket) {
		// these are the only packets a client can send before authenticating
		if (packet.cmd === 'GetDataPackage') {
			const games = packet.games ?? Object.keys(this.world.packages);
			session.deliver([
				{
					cmd: 'DataPackage',
					data: {
						games: Object.fromEntries(games.map((game) => [game, this.world.packages[game]]))
					}
				}
			]);
			return;
		}
		if (packet.cmd === 'Connect') {
			this.authenticate(session, packet);
			return;
		}

		const { slot } = session;
		if (!slot) {
			return;
		}

		switch (packet.cmd) {
			case 'Get':
				session.deliver([
					{
						// the server echoes extra properties back, archipelago.js uses this to match replies
						...packet,
						cmd: 'Retrieved',
						keys: Object.fromEntries(packet.keys.map((key) => [key, this.readStorage(key)]))
					}
				]);
				break;
			case 'SetNotify':
				packet.keys.forEach((key) => session.watchedKeys.add(key));
				break;
			case 'LocationScouts':
				this.scout(session, slot, packet);
				break;
			case 'LocationChecks':
				packet.locations.forEach((location) => this.checkLocation(slot, location));
				break;
			case 'Say':
				this.broadcast(chatMessage(slot, packet.text));
				if (/^!hint\s/i.test(packet.text)) {
					this.hintItem(session, slot, packet.text.slice('!hint'.length).trim());
				}
				break;
			default:
				console.warn(`[mocks] The mock server doesn't handle "${packet.cmd}" packets.`, packet);
		}
	}

	private roomInfo(): API.RoomInfoPacket {
		const { packages } = this.world;
		return {
			cmd: 'RoomInfo',
			version: VERSION,
			generator_version: VERSION,
			tags: ['AP'],
			password: this.room.password !== undefined,
			permissions: PERMISSIONS,
			hint_cost: this.room.hintCostPercentage,
			location_check_points: this.room.locationCheckPoints,
			games: Object.keys(packages),
			datapackage_checksums: Object.fromEntries(
				Object.entries(packages).map(([game, { checksum }]) => [game, checksum])
			),
			seed_name: String(this.room.seed),
			time: Date.now() / 1000
		};
	}

	private authenticate(session: Session, packet: API.ConnectPacket) {
		const slot = this.world.slots.find(({ player }) => player.name === packet.name);
		const errors: API.ConnectionError[] = [];
		if (!slot) {
			errors.push('InvalidSlot');
		}
		if (this.room.password !== undefined && packet.password !== this.room.password) {
			errors.push('InvalidPassword');
		}
		if (!slot || errors.length > 0) {
			session.deliver([{ cmd: 'ConnectionRefused', errors }]);
			return;
		}

		session.slot = slot;
		if (slot.status === clientStatuses.disconnected) {
			this.setStatus(slot, clientStatuses.connected);
		}

		const { slots } = this.world;
		session.deliver([
			{
				cmd: 'Connected',
				team: 0,
				slot: slot.number,
				players: slots.map(({ number, player }) => ({
					team: 0,
					slot: number,
					name: player.name,
					alias: player.alias ?? player.name
				})),
				slot_info: Object.fromEntries(
					slots.map(({ number, player }) => [
						number,
						{
							name: player.name,
							game: player.game.name,
							type: slotTypes.player,
							group_members: []
						}
					])
				),
				missing_locations: [...slot.placements.keys()].filter((id) => !slot.checked.has(id)),
				checked_locations: [...slot.checked],
				slot_data: {},
				hint_points: this.hintPoints(slot)
			},
			{ cmd: 'ReceivedItems', index: 0, items: this.receivedItems(slot) }
		]);

		this.broadcast(joinMessage(slot, packet.tags));
		session.deliver([tutorialMessage()]);

		this.activityTimer ??= setInterval(() => this.simulateActivity(), ACTIVITY_INTERVAL_MS);
	}

	private closeSession(session: Session) {
		if (!this.sessions.delete(session) || !session.slot) {
			return;
		}

		const { slot } = session;
		this.broadcast(partMessage(slot));
		if (
			slot.player.status === clientStatuses.disconnected &&
			slot.status === clientStatuses.connected &&
			this.sessionsFor(slot.number).length === 0
		) {
			this.setStatus(slot, clientStatuses.disconnected);
		}

		if (![...this.sessions].some((other) => other.slot)) {
			clearInterval(this.activityTimer);
			this.activityTimer = undefined;
		}
	}

	// --- game state ---

	// checks a random location for a random player, as if everyone was busy playing
	private simulateActivity() {
		const { slots, random } = this.world;
		const active = slots.filter(
			({ status, checked, placements }) =>
				status !== clientStatuses.disconnected && checked.size < placements.size
		);
		const slot = active[Math.floor(random() * active.length)];
		if (!slot) {
			return;
		}

		const missing = [...slot.placements.keys()].filter((id) => !slot.checked.has(id));
		this.checkLocation(slot, missing[Math.floor(random() * missing.length)]);
	}

	private checkLocation(slot: Slot, location: number) {
		const placement = slot.placements.get(location);
		if (!placement || slot.checked.has(location)) {
			return;
		}

		const receiver = this.world.slots[placement.receiver - 1];
		const index = this.receivedItems(receiver).length;
		slot.checked.add(location);

		this.sendTo(receiver.number, {
			cmd: 'ReceivedItems',
			index,
			items: [{ ...this.toNetworkItem(placement), player: placement.finder }]
		});
		this.broadcast(itemSendMessage(placement));
		this.sendTo(slot.number, {
			cmd: 'RoomUpdate',
			permissions: PERMISSIONS,
			checked_locations: [location],
			hint_points: this.hintPoints(slot)
		});

		const hintIndex = this.findHintIndex(placement);
		if (hintIndex !== -1) {
			this.world.hints[hintIndex] = createHint(placement, true);
			this.notifyHints([placement]);
		}

		if (slot.checked.size === slot.placements.size && slot.status !== clientStatuses.goal) {
			this.setStatus(slot, clientStatuses.goal);
			this.broadcast(goalMessage(slot));
		}
	}

	private scout(session: Session, slot: Slot, packet: API.LocationScoutsPacket) {
		const placements = packet.locations
			.map((location) => slot.placements.get(location))
			.filter((placement) => placement !== undefined);

		if (packet.create_as_hint) {
			const added = this.addHints(placements);
			// 1 announces every hint again, 2 only announces the ones that are new
			this.announceHints(packet.create_as_hint === 1 ? placements : added);
		}

		session.deliver([
			{ cmd: 'LocationInfo', locations: placements.map((item) => this.toNetworkItem(item)) }
		]);
	}

	// handles `!hint <item name>`, which spends hint points to reveal one of the player's items
	private hintItem(session: Session, slot: Slot, itemName: string) {
		const reply = (message: string) => session.deliver([commandResultMessage(message)]);

		const [name, item] =
			Object.entries(this.world.packages[slot.player.game.name].item_name_to_id).find(
				([name]) => name.toLowerCase() === itemName.toLowerCase()
			) ?? [];
		if (item === undefined) {
			reply(`Nothing found for "${itemName}". Mock hints need the item's full name.`);
			return;
		}

		const placement = this.world.slots
			.flatMap((other) => [...other.placements.values()])
			.find(
				(candidate) =>
					candidate.receiver === slot.number &&
					candidate.item === item &&
					!this.isChecked(candidate) &&
					this.findHintIndex(candidate) === -1
			);
		if (!placement) {
			reply(`Every ${name} has already been hinted or found.`);
			return;
		}

		const points = this.hintPoints(slot);
		const cost = this.hintCost(slot);
		if (points < cost) {
			reply(`You can't afford the hint. You have ${points} points and need at least ${cost}.`);
			return;
		}

		slot.hintsUsed++;
		this.announceHints(this.addHints([placement]));
		this.sendTo(slot.number, {
			cmd: 'RoomUpdate',
			permissions: PERMISSIONS,
			hint_points: this.hintPoints(slot)
		});
	}

	private addHints(placements: Placement[]) {
		const added = placements.filter((placement) => this.findHintIndex(placement) === -1);
		this.world.hints.push(
			...added.map((placement) => createHint(placement, this.isChecked(placement)))
		);
		this.notifyHints(added);
		return added;
	}

	private setStatus(slot: Slot, status: number) {
		slot.status = status;
		this.notifyWatchers(statusKey(slot.number));
	}

	private isChecked(placement: Placement) {
		return this.world.slots[placement.finder - 1].checked.has(placement.location);
	}

	private findHintIndex(placement: Placement) {
		return this.world.hints.findIndex(
			(hint) => hint.finding_player === placement.finder && hint.location === placement.location
		);
	}

	private hintCost(slot: Slot) {
		const { hintCostPercentage } = this.room;
		return hintCostPercentage > 0
			? Math.max(1, Math.floor(hintCostPercentage * slot.placements.size * 0.01))
			: 0;
	}

	private hintPoints(slot: Slot) {
		return slot.checked.size * this.room.locationCheckPoints - slot.hintsUsed * this.hintCost(slot);
	}

	private receivedItems(slot: Slot): API.NetworkItem[] {
		return this.world.slots
			.flatMap((other) => [...other.placements.values()])
			.filter((placement) => placement.receiver === slot.number && this.isChecked(placement))
			.map((placement) => ({ ...this.toNetworkItem(placement), player: placement.finder }));
	}

	// `player` is the receiver when scouting, but the finder everywhere else in the protocol
	private toNetworkItem({ item, location, receiver, flags }: Placement): API.NetworkItem {
		return { item, location, player: receiver, flags };
	}

	// --- delivery ---

	private sessionsFor(slot: number) {
		return [...this.sessions].filter((session) => session.slot?.number === slot);
	}

	private sendTo(slot: number, packet: API.ServerPacket) {
		this.sessionsFor(slot).forEach((session) => session.deliver([packet]));
	}

	private broadcast(packet: API.ServerPacket) {
		this.sessions.forEach((session) => session.slot && session.deliver([packet]));
	}

	// hint messages only go to the players involved
	private announceHints(placements: Placement[]) {
		for (const placement of placements) {
			for (const slot of new Set([placement.finder, placement.receiver])) {
				this.sendTo(slot, hintMessage(placement, this.isChecked(placement)));
			}
		}
	}

	private notifyHints(placements: Placement[]) {
		const slots = new Set(placements.flatMap(({ finder, receiver }) => [finder, receiver]));
		slots.forEach((slot) => this.notifyWatchers(hintsKey(slot)));
	}

	private notifyWatchers(key: string) {
		const value = this.readStorage(key);
		for (const session of this.sessions) {
			if (session.watchedKeys.has(key)) {
				session.deliver([{ cmd: 'SetReply', key, value, original_value: null }]);
			}
		}
	}

	private readStorage(key: string): API.JSONSerializable {
		for (const { number, status } of this.world.slots) {
			if (key === hintsKey(number)) {
				return this.world.hints.filter(
					(hint) => hint.finding_player === number || hint.receiving_player === number
				);
			}
			if (key === statusKey(number)) {
				return status;
			}
		}
		return null;
	}
}
