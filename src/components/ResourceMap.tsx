import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Language, ResourceEntry } from '../types';

interface ResourceMapProps {
  items: ResourceEntry[];
  lang: Language;
}

const ResourceMap: React.FC<ResourceMapProps> = ({ items, lang }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const first = items[0] ?? { lat: 18.52, lon: 73.856 };
    const map = L.map(containerRef.current, {
      center: [first.lat, first.lon],
      zoom: 8,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 18,
    }).addTo(map);

    items.forEach((item) => {
      L.circleMarker([item.lat, item.lon], {
        radius: 9,
        fillColor: '#166534',
        color: '#ffffff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.9,
      })
        .addTo(map)
        .bindPopup(`<strong>${item.name[lang]}</strong><br/>${item.priceText[lang]}`);
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [items, lang]);

  return (
    <div
      ref={containerRef}
      data-testid="resource-leaflet-map"
      className="w-full h-56 rounded-2xl border border-stone-200 overflow-hidden bg-stone-100"
    />
  );
};

export default ResourceMap;
