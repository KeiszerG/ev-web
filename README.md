# EV Telemetry & Trip Planner (Web App lane)

Next.js 14 + TypeScript. Dashboard (SOC gauge, SOH/temp trends, 20%/80% alerts), route planner (SOC-aware station list, OSRM routing on OpenStreetMap), and charging bookings.
Runs on **simulated data** until the dongle starts POSTing.

## 1. Run locally (VS Code)
1. Install Node.js 20+ and Git. Open this folder in VS Code (`File > Open Folder`).
2. Terminal (`Ctrl+\``): `npm install`
3. Copy `.env.example` to `.env.local` and set `DEVICE_API_KEY` to a long random string.
4. `npm run dev` → http://localhost:3000

## 2. Push to GitHub
1. Create an empty repo on github.com (no README).
2. In the VS Code terminal:
```
git init
git add .
git commit -m "Initial web app"
git branch -M main
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```
(`.env.local` is git-ignored, so your key is never uploaded.)

## 3. Deploy on Vercel
1. vercel.com → sign in with GitHub → **Add New > Project** → import the repo (framework is auto-detected as Next.js).
2. Under **Environment Variables** add `DEVICE_API_KEY` (same value the dongle will send) and optionally `ENABLE_SIMULATOR=true`.
3. Deploy. Every `git push` to `main` redeploys automatically; other branches get preview URLs.

## 4. API (matches thesis Fig. 3.3 / 3.5)
| Method | Path | Notes |
|---|---|---|
| POST | `/api/v1/telemetry` | Dongle → server. Header `x-api-key`. Body: one packet or an array (buffered offline records). |
| GET | `/api/v1/telemetry/latest` | Dashboard feed. Falls back to simulated data if no packet in last 15 s (`source` field says which). |
| GET | `/api/v1/telemetry/history?limit=60` | Trend charts. |
| GET | `/api/v1/charging-stations` | Station list. |
| GET/POST | `/api/v1/reservations` | Bookings (conflict check = overlapping bookings < station ports). |
| DELETE | `/api/v1/reservations/:id` | Cancel. |

Packet (agree final names/units with firmware + backend lanes):
```json
{"vehicleId":"ebike-001","timestamp":"2026-12-18T03:55:15Z","soc":76,"voltage":52.1,"current":8.4,"temperature":31.5,"lat":14.3187,"lng":120.9744}
```
Test: `curl -X POST https://<your-app>.vercel.app/api/v1/telemetry -H "x-api-key: <key>" -H "content-type: application/json" -d '<packet>'`

## 5. Known gaps — do before the defense
- **Storage is in-memory** (`lib/store.ts`). On Vercel, serverless instances don't share memory, so real dongle data and bookings can disappear. Replace the functions in `lib/store.ts` with a hosted database (thesis uses MySQL; schema in `db/schema.sql`; Vercel-friendly options: Neon/Postgres, TiDB or PlanetScale-style MySQL, Upstash Redis). Keep the function signatures and nothing else changes.
- **Stations are placeholders** (`lib/stations.ts`) — replace with your real/assigned test stations.
- **SOH** is taken from the packet or defaults to 100; the thesis computes it server-side from charge cycles (§3.3.5). That belongs with the backend/analytics lanes.
- **No user login yet** (thesis: JWT). Dongle auth is the API key only.
- **Booking is outside the thesis scope** (§3.4.3, §3.5.2). Tell your adviser, or remove `/bookings` before the defense.
- Thesis names Google Maps; this uses OpenStreetMap + public OSRM (free, no billing). Fine for a prototype; OSRM's demo server has no uptime guarantee.
