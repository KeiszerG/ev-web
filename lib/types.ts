// Field names follow thesis §3.3.2 (six telemetry parameters + derived values).
export interface Telemetry {
  vehicleId: string;
  timestamp: string; // ISO 8601
  soc: number; // State of Charge, %
  soh: number; // State of Health, % (server-side, §3.3.5)
  voltage: number; // Battery pack voltage, V
  current: number; // Current draw, A
  temperature: number; // Pack temperature, °C
  lat: number;
  lng: number;
  power: number; // Instantaneous power, W
  rangeKm: number; // Estimated remaining range, km
  source: "dongle" | "simulated";
}

export type StationStatus = "available" | "limited" | "offline";
export interface Station {
  id: string;
  name: string;
  lat: number;
  lng: number;
  connectors: string[];
  status: StationStatus;
  ports: number;
  powerKw: number;
}

export interface Reservation {
  id: string;
  stationId: string;
  stationName: string;
  connector: string;
  vehicleId: string;
  driverName: string;
  start: string; // ISO
  durationMin: number;
  status: "confirmed" | "cancelled";
  createdAt: string;
}
