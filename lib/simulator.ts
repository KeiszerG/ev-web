import type { Telemetry } from "./types";
import { NOMINAL_WH } from "./config";

// Stateless simulator: a pure function of time, so it behaves identically on serverless.
// Drives SOC through a slow 15%→90% sweep so alerts (<20, >80) are visible in a demo.
export function simulate(vehicleId: string, now = Date.now()): Telemetry {
  const t = now / 1000;
  const phase = (t % 600) / 600; // 10-minute cycle
  const tri = phase < 0.5 ? phase * 2 : 2 - phase * 2; // 0..1..0
  const soc = 15 + tri * 75;
  const voltage = 42 + (soc / 100) * 12 + Math.sin(t / 7) * 0.15; // ~48V pack (13S) range
  const current = 8 + Math.sin(t / 5) * 4 + Math.sin(t / 23) * 2;
  const temperature = 30 + Math.sin(t / 60) * 4 + (current / 20) * 3;
  const angle = t / 90;
  const lat = 14.3187 + Math.sin(angle) * 0.004;
  const lng = 120.9744 + Math.cos(angle) * 0.006;
  const power = voltage * current;
  const soh = 96 - (Math.floor(t / 86400) % 10) * 0.1;
  return {
    vehicleId, timestamp: new Date(now).toISOString(), soc: round(soc), soh: round(soh),
    voltage: round(voltage), current: round(current), temperature: round(temperature),
    lat: +lat.toFixed(6), lng: +lng.toFixed(6), power: round(power), rangeKm: estimateRangeKm(soc, soh),
    source: "simulated",
  };
}
const round = (n: number) => Math.round(n * 100) / 100;

// Simplified energy model (thesis §3.3.2: "simplified energy consumption model").
export function estimateRangeKm(soc: number, soh: number, whPerKm = 20, nominalWh = NOMINAL_WH) {
  return round(((soc / 100) * nominalWh * (soh / 100)) / whPerKm);
}
