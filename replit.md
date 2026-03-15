# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite, Recharts, Framer Motion, Tailwind CSS

## Project: OmniMesh Nexus

AI-powered intelligent mesh networking dashboard. Three-layer architecture (access/bridge/backbone) with simulated DRL routing, federated learning, and multi-transport AI selection.

### Features
- Live mesh topology map (SVG force-directed graph)
- Node management with telemetry (signal, battery, packet loss, queue, hops)
- Bridge monitor (access/backbone counts, messages routed, AI decisions)
- AI Transport Selector (predicts BLE/LoRa/SMS/QR/Satellite/IP/Meshtastic)
- Federated Learning panel (FL round accuracy chart, free rider detection)
- Message routing log (hops, latency, transport, AI confidence)
- Network stats bar (online nodes, success rate, avg latency, avg hops)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── omnimesh-nexus/     # React+Vite OmniMesh dashboard (root path /)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
│   └── src/seed-omnimesh.ts # DB seeder
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Database Schema (lib/db/src/schema/mesh_nodes.ts)

- `mesh_nodes` — mesh nodes with telemetry and location
- `bridge_nodes` — bridge orchestrators
- `routing_messages` — message routing log
- `fl_rounds` — federated learning round history

## API Routes (artifacts/api-server/src/routes/)

- `GET /api/nodes` — list all nodes
- `POST /api/nodes` — create a node
- `GET /api/nodes/:id` — get single node
- `PATCH /api/nodes/:id` — update node telemetry
- `DELETE /api/nodes/:id` — delete node
- `GET /api/bridges` — list bridge nodes
- `GET /api/messages?limit=N` — routing log
- `POST /api/messages` — log a message
- `GET /api/federated/metrics` — FL metrics + round history
- `POST /api/transport/predict` — AI transport prediction
- `GET /api/network/stats` — overall network stats

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references
- `pnpm --filter @workspace/db run push` — sync DB schema

## Seeding

`pnpm --filter @workspace/scripts run seed-omnimesh` — seeds 12 mesh nodes, 2 bridges, 60 routing messages, 25 FL rounds
