import type { Station } from "./types";
// PLACEHOLDER stations around Adventist University of the Philippines (Silang, Cavite).
// The thesis says test stations are assigned/simulated for evaluation (Scope & Limitations),
// and Member 4 will seed real data (tracker: "Seed Charging_Stations table with real station data").
// Replace these coordinates/names with your real list.
export const STATIONS: Station[] = [
  { id: "st-001", name: "AUP Main Gate Charger", lat: 14.3187, lng: 120.9744, connectors: ["Type 2", "GB/T"], status: "available", ports: 4, powerKw: 7 },
  { id: "st-002", name: "AUP Engineering Building", lat: 14.3207, lng: 120.9769, connectors: ["Type 2"], status: "available", ports: 2, powerKw: 3.3 },
  { id: "st-003", name: "Puting Kahoy Community Hub", lat: 14.3265, lng: 120.9812, connectors: ["GB/T", "CCS2"], status: "limited", ports: 2, powerKw: 22 },
  { id: "st-004", name: "Silang Town Proper Station", lat: 14.2300, lng: 120.9750, connectors: ["Type 2", "CCS2"], status: "available", ports: 6, powerKw: 50 },
  { id: "st-005", name: "Aguinaldo Hwy Roadside Charger", lat: 14.3100, lng: 120.9650, connectors: ["Type 2"], status: "offline", ports: 2, powerKw: 7 },
];
