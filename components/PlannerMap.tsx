"use client";
import { useEffect, useRef } from "react";
import L from "leaflet";
import type { Station } from "@/lib/types";

const COLOR = { available: "#1a9e6b", limited: "#d99a0b", offline: "#8a8f8c" } as const;

export default function PlannerMap({ me, stations, selectedId, route, onSelect }: {
  me: { lat: number; lng: number } | null; stations: Station[]; selectedId: string | null;
  route: [number, number][] | null; onSelect: (id: string) => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const fitted = useRef(false);

  useEffect(() => {
    if (!el.current || map.current) return;
    map.current = L.map(el.current).setView([14.3187, 120.9744], 13);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap contributors" }).addTo(map.current);
    layer.current = L.layerGroup().addTo(map.current);
    return () => { map.current?.remove(); map.current = null; };
  }, []);

  useEffect(() => {
    const m = map.current, g = layer.current; if (!m || !g) return;
    g.clearLayers();
    stations.forEach((s) => {
      L.circleMarker([s.lat, s.lng], { radius: s.id === selectedId ? 12 : 8, color: s.id === selectedId ? "#000" : "#fff", weight: 2, fillColor: COLOR[s.status], fillOpacity: 1 })
        .bindTooltip(`${s.name} (${s.status})`).on("click", () => onSelect(s.id)).addTo(g);
    });
    if (me) L.circleMarker([me.lat, me.lng], { radius: 9, color: "#fff", weight: 3, fillColor: "#2563eb", fillOpacity: 1 }).bindTooltip("You are here").addTo(g);
    if (route) L.polyline(route, { color: "#2563eb", weight: 5, opacity: 0.8 }).addTo(g);
    if (!fitted.current && stations.length) { m.fitBounds(L.latLngBounds(stations.map((s) => [s.lat, s.lng] as [number, number])).pad(0.2)); fitted.current = true; }
  }, [me, stations, selectedId, route, onSelect]);

  return <div ref={el} className="map" />;
}
