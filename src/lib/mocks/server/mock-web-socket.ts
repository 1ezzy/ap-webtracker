import type { API } from 'archipelago.js';
import type { MockArchipelagoServer } from './mock-archipelago-server';

const LATENCY_MS = 50;

// the parts of the WebSocket interface that archipelago.js relies on, connected to a mock server
class MockWebSocket {
	readyState: number = WebSocket.CONNECTING;

	onopen: ((event: Event) => void) | null = null;
	onmessage: ((event: MessageEvent<string>) => void) | null = null;
	onclose: ((event: CloseEvent) => void) | null = null;
	onerror: ((event: Event) => void) | null = null;

	private session: ReturnType<MockArchipelagoServer['connect']> | undefined;

	constructor(
		readonly url: string,
		server: MockArchipelagoServer
	) {
		setTimeout(() => {
			if (this.readyState !== WebSocket.CONNECTING) {
				return;
			}
			this.readyState = WebSocket.OPEN;
			this.onopen?.(new Event('open'));
			this.session = server.connect((packets) => this.deliver(packets));
		}, LATENCY_MS);
	}

	send(data: string) {
		const packets: API.ClientPacket[] = JSON.parse(data);
		this.session?.receive(packets);
	}

	close() {
		if (this.readyState === WebSocket.CLOSED) {
			return;
		}
		this.readyState = WebSocket.CLOSED;
		this.session?.close();
		setTimeout(() => this.onclose?.(new CloseEvent('close')), LATENCY_MS);
	}

	// serialized right away, so later changes to the server's state can't leak into this message
	private deliver(packets: API.ServerPacket[]) {
		const data = JSON.stringify(packets);
		setTimeout(() => {
			if (this.readyState === WebSocket.OPEN) {
				this.onmessage?.(new MessageEvent('message', { data }));
			}
		}, LATENCY_MS);
	}
}

// Sends WebSocket connections for `hostName` to the mock server. Any other host still gets a real
// WebSocket, which keeps Vite's hot reloading and real Archipelago servers working.
export const interceptWebSocket = (hostName: string, server: MockArchipelagoServer) => {
	window.WebSocket = new Proxy(window.WebSocket, {
		construct(target, args: ConstructorParameters<typeof WebSocket>) {
			const url = new URL(args[0], location.href);
			return url.hostname === hostName
				? new MockWebSocket(url.href, server)
				: Reflect.construct(target, args);
		}
	});
};
