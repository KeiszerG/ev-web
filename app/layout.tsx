import "./globals.css";
import "leaflet/dist/leaflet.css";
import type { Metadata, Viewport } from "next";
import Nav from "@/components/Nav";
export const metadata: Metadata = { title: "EV Telemetry & Trip Planner", description: "Energy-aware EV telemetry dashboard, route planner and charging bookings." };
export const viewport: Viewport = { width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body><Nav /><main className="wrap">{children}</main></body></html>);
}
