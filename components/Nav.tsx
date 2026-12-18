"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
export default function Nav() {
  const p = usePathname();
  const L = [["/", "Dashboard"], ["/planner", "Route planner"], ["/bookings", "Charging bookings"]];
  return (
    <nav className="nav"><b>⚡ EV Telemetry</b>
      {L.map(([h, t]) => <Link key={h} href={h} className={p === h ? "on" : ""}>{t}</Link>)}
    </nav>
  );
}
