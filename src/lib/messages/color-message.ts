import { connectionManager } from '$lib/clients/connection-manager.svelte';
import type { MessageNode } from 'archipelago.js';

export interface MessageNodeWithColor {
	node: MessageNode;
	color: string;
}

const COLOR_MESSAGE_TAILWIND_MAP: Record<string, string> = {
	bold: 'text-yellow-500',
	underline: 'text-yellow-200',
	red: 'text-red-500',
	green: 'text-green-500',
	yellow: 'text-yellow-300',
	blue: 'text-blue-500',
	magenta: 'text-purple-500',
	cyan: 'text-cyan-300',
	white: 'text-white'
};

export const mapMessageWithColors = (nodes: MessageNode[]): MessageNodeWithColor[] => {
	return nodes.map((uncoloredNode) => {
		switch (uncoloredNode.type) {
			case 'item':
				if (uncoloredNode.item.progression) {
					return { node: uncoloredNode, color: 'text-green-500' };
				} else if (uncoloredNode.item.useful) {
					return { node: uncoloredNode, color: 'text-text-yellow-300' };
				} else if (uncoloredNode.item.trap) {
					return { node: uncoloredNode, color: 'text-red-500' };
				}

				return { node: uncoloredNode, color: 'text-purple-500' };
			case 'location':
				return { node: uncoloredNode, color: 'text-blue-500' };
			case 'color':
				if (COLOR_MESSAGE_TAILWIND_MAP[uncoloredNode.color]) {
					return { node: uncoloredNode, color: COLOR_MESSAGE_TAILWIND_MAP[uncoloredNode.color] };
				}

				return { node: uncoloredNode, color: 'text-zinc-500' };
			case 'player':
				return connectionManager.connectedSlots.has(uncoloredNode.player.slot)
					? { node: uncoloredNode, color: 'text-green-500' }
					: { node: uncoloredNode, color: 'text-zinc-500' };
			case 'text':
				return { node: uncoloredNode, color: 'text-white' };
			default:
				return { node: uncoloredNode, color: 'text-white' };
		}
	});
};
