# OmniMesh Nexus

A full-stack AI-powered intelligent mesh networking dashboard with a dark cyberpunk UI.

## Architecture

**Monorepo** managed with `pnpm workspaces`.

### Artifacts
- `artifacts/omnimesh-nexus` — React + Vite frontend (cyberpunk dark theme)
- `artifacts/api-server` — Express.js API backend (port 8080)

### Libraries
- `lib/db` — Drizzle ORM schema + PostgreSQL client
- `lib/api-spec` — OpenAPI 3.0 spec (`openapi.yaml`) + Orval codegen
- `lib/api-client-react` — Generated React Query hooks (via Orval)
- `lib/api-zod` — Generated Zod schemas (via Orval)
- `lib/replit-auth-web` — Replit OIDC PKCE auth hook for React

### Scripts
- `scripts/` — DB seed script: `pnpm --filter @workspace/scripts run seed-omnimesh`

## Features

1. **Dashboard** — Live topology SVG map, network stats cards, framer-motion animations
2. **Mesh Nodes** — Full CRUD (BLE/LoRa/SMS/QR/Satellite/IP/Meshtastic), real-time telemetry
3. **Bridge Monitor** — Cross-layer translation node status with live routing stats
4. **AI Router** — Transport selector with probability bar chart (Recharts), live prediction
5. **Federated Learning** — Convergence chart, round history, accuracy/loss metrics
6. **Routing Log** — Real-time message stream, transport filters, success/failure indicators
7. **Authentication** — Replit Auth (OIDC PKCE), login gate, user display + logout in sidebar
8. **Live Simulation** — Background ticker (every 5s): updates node telemetry, generates routing messages, advances FL rounds

## Database (PostgreSQL via Drizzle)
Tables:
- `mesh_nodes` — Node registry with telemetry (signal, battery, queue, packet loss)
- `bridge_nodes` — Bridge nodes with routing stats
- `routing_messages` — Full message log with transport, hops, latency, AI confidence
- `fl_rounds` — Federated learning round history
- `sessions` — Auth sessions (Replit Auth)
- `users` — User store (Replit Auth)

Seed: `pnpm --filter @workspace/scripts run seed-omnimesh`
Push schema: `pnpm --filter @workspace/db run push`
Codegen: `pnpm --filter @workspace/api-spec run codegen`

## Cyberpunk Design System
- Background: deep navy `hsl(220 30% 4%)`
- Primary: neon cyan `hsl(190 100% 50%)` — glow effects everywhere
- Accent: electric purple `hsl(280 100% 65%)`
- CSS utilities: `.cyber-panel`, `.cyber-input`, `.glow-text`, `.glow-text-accent`
- Font: `Orbitron` (display), system sans (body)
- Badge variants: default, secondary, destructive, outline, success, warning

## Workflows
- `artifacts/omnimesh-nexus: web` — Vite dev server
- `artifacts/api-server: API Server` — Express API + simulation
- `artifacts/mockup-sandbox: Component Preview Server` — Canvas previews

## Environment Variables
- `DATABASE_URL` — PostgreSQL connection string (auto-provided by Replit)
