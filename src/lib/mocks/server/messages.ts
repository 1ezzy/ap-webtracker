import type { API } from 'archipelago.js';
import type { Placement, Slot } from './world';

// Builders for the PrintJSON packets that make up the message feed. Wording follows the real
// Archipelago server.

const text = (value: string): API.JSONMessagePart => ({ text: value });
const playerPart = (slot: number): API.JSONMessagePart => ({
	type: 'player_id',
	text: String(slot)
});
const itemPart = (placement: Placement): API.JSONMessagePart => ({
	type: 'item_id',
	text: String(placement.item),
	flags: placement.flags,
	player: placement.receiver
});
const locationPart = (placement: Placement): API.JSONMessagePart => ({
	type: 'location_id',
	text: String(placement.location),
	player: placement.finder
});

const aliasOf = (slot: Slot) => slot.player.alias ?? slot.player.name;

// in PrintJSON packets the item's `player` is whoever's world it was found in
const toNetworkItem = (placement: Placement): API.NetworkItem => ({
	item: placement.item,
	location: placement.location,
	player: placement.finder,
	flags: placement.flags
});

export const itemSendMessage = (placement: Placement): API.ItemSendJSONPacket => ({
	cmd: 'PrintJSON',
	type: 'ItemSend',
	receiving: placement.receiver,
	item: toNetworkItem(placement),
	data:
		placement.finder === placement.receiver
			? [
					playerPart(placement.finder),
					text(' found their '),
					itemPart(placement),
					text(' ('),
					locationPart(placement),
					text(')')
				]
			: [
					playerPart(placement.finder),
					text(' sent '),
					itemPart(placement),
					text(' to '),
					playerPart(placement.receiver),
					text(' ('),
					locationPart(placement),
					text(')')
				]
});

export const hintMessage = (placement: Placement, found: boolean): API.HintJSONPacket => ({
	cmd: 'PrintJSON',
	type: 'Hint',
	receiving: placement.receiver,
	item: toNetworkItem(placement),
	found,
	data: [
		text('[Hint]: '),
		playerPart(placement.receiver),
		text("'s "),
		itemPart(placement),
		text(' is at '),
		locationPart(placement),
		text(' in '),
		playerPart(placement.finder),
		text("'s World. "),
		{ type: 'color', color: found ? 'green' : 'red', text: found ? '(found)' : '(not found)' }
	]
});

export const joinMessage = (slot: Slot, tags: string[]): API.JoinJSONPacket => ({
	cmd: 'PrintJSON',
	type: 'Join',
	team: 0,
	slot: slot.number,
	tags,
	data: [text(`${aliasOf(slot)} (Team #1) viewing ${slot.player.game.name} has joined.`)]
});

export const partMessage = (slot: Slot): API.PartJSONPacket => ({
	cmd: 'PrintJSON',
	type: 'Part',
	team: 0,
	slot: slot.number,
	data: [text(`${aliasOf(slot)} (Team #1) has stopped viewing the game.`)]
});

export const chatMessage = (slot: Slot, message: string): API.ChatJSONPacket => ({
	cmd: 'PrintJSON',
	type: 'Chat',
	team: 0,
	slot: slot.number,
	message,
	data: [text(`${aliasOf(slot)}: ${message}`)]
});

export const goalMessage = (slot: Slot): API.GoalJSONPacket => ({
	cmd: 'PrintJSON',
	type: 'Goal',
	team: 0,
	slot: slot.number,
	data: [text(`${aliasOf(slot)} (Team #1) has completed their goal.`)]
});

export const commandResultMessage = (message: string): API.CommandResultJSONPacket => ({
	cmd: 'PrintJSON',
	type: 'CommandResult',
	data: [text(message)]
});

export const tutorialMessage = (): API.TutorialJSONPacket => ({
	cmd: 'PrintJSON',
	type: 'Tutorial',
	data: [text('Now that you are connected, you can use !hint <item name> to get a hint.')]
});
