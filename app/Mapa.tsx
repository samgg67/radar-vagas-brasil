"use client";
import { MapContainer, TileLayer, GeoJSON } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";

export default function Mapa({ contagem, onSelect }: { contagem: Record<string, number>; onSelect: (uf: string) => void }) { // MUDOU
  const [geo, setGeo] = useState<any>(null);
  useEffect(() => { fetch("/brazil-states.geojson").then(r => r.json()).then(setGeo); }, []);
  const max = Math.max(1, ...Object.values(contagem));
  const cor = (n: number) => `rgba(37, 99, 235, ${n === 0 ? 0.05 : 0.2 + 0.8 * (n / max)})`;

  return (
    <MapContainer center={[-14, -52]} zoom={4} style={{ height: 450 }} className="rounded mb-6">
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="© OpenStreetMap" />
      {geo && (
        <GeoJSON key={JSON.stringify(contagem)} data={geo}
          style={(f) => ({ fillColor: cor(contagem[f?.properties.sigla] ?? 0), fillOpacity: 1, color: "#fff", weight: 1 })}
          onEachFeature={(f, layer) => { 
            layer.bindTooltip(`${f.properties.name}: ${contagem[f.properties.sigla] ?? 0} vagas`);
            layer.on("click", () => onSelect(f.properties.sigla));
          }} />
      )}
    </MapContainer>
  );
}