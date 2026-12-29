## AI Usage Disclosure

The code contained in the `mocks` library was generated using AI.

## Mock data

`pnpm dev:mock` runs the app against an in-memory Archipelago server, no real multiworld needed.

Only the network is faked. The mock server sends the same packets a real one would, so
`archipelago.js`, `Connection` and `ConnectionManager` all run their real code.

- `fixtures/room.ts`: players, progress, hints and room settings. **Edit this to change the data.**
- `fixtures/games.ts`: the items and locations of each game
- `server/world.ts`: shuffles the fixtures into a multiworld (same seed, same result)
- `server/mock-archipelago-server.ts`: responds to packets and simulates players finding items
- `server/mock-web-socket.ts`: routes connections for `mock.local` to the mock server
- `index.ts`: `enableMocks()`, called from `src/hooks.client.ts`

The app connects as the first player automatically. To use the connection form, open `/?login` and
connect to host `mock.local`, any port, with a slot name from `fixtures/room.ts`. An unknown slot name
is refused, as is a wrong password if the room has one.
