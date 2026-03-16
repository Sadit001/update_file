"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface Position {
  lat: number;
  lng: number;
}

interface LiveMapClientProps {
  policePosition: Position;
  ambulancePosition: Position | null;
  ambulanceDirection: string;
  isActive: boolean;
}

// Center map view on police position initially
function CenterMap({ position }: { position: Position }) {
  const map = useMap();
  useEffect(() => {
    // We already start centered on Dhaka, but let's fly to the police position
    // if the map should follow them. For now, just fly to it on mount/update.
    map.flyTo([position.lat, position.lng], map.getZoom(), {
      animate: true,
      duration: 1.5,
    });
  }, [position, map]);
  return null;
}

export default function LiveMapClient({
  policePosition,
  ambulancePosition,
  ambulanceDirection,
  isActive,
}: LiveMapClientProps) {
  const policeIcon = L.divIcon({
    className: "custom-police-icon",
    html: `<div class="w-8 h-8 bg-[#1e3a5f] rounded-full border-2 border-white flex items-center justify-center text-white font-bold shadow-md">P</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });

  const getAmbulanceIcon = (direction: string, active: boolean) => {
    let rotation = 0;
    switch (direction) {
      case "North":
        rotation = 0;
        break; // Going north, pointing up
      case "East":
        rotation = 90;
        break;
      case "South":
        rotation = 180;
        break;
      case "West":
        rotation = -90;
        break;
    }

    return L.divIcon({
      className: "custom-ambulance-icon",
      html: `
        <div class="relative w-10 h-10 flex items-center justify-center">
          ${active ? '<div class="absolute inset-0 bg-red-500/30 rounded-full animate-ping" style="animation-duration: 1.5s;"></div>' : ""}
          <div class="relative w-9 h-9 bg-red-600 rounded-full border-2 border-white flex items-center justify-center shadow-lg transform transition-transform duration-500" style="transform: rotate(${rotation}deg)">
             <div class="text-white">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-up"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>
             </div>
          </div>
        </div>
      `,
      iconSize: [40, 40],
      iconAnchor: [20, 20],
    });
  };

  // Dhaka City Coordinates
  const dhakaCenter: [number, number] = [23.8103, 90.4125];

  return (
    <div className="relative w-full rounded-lg overflow-hidden border-2 border-border bg-muted z-0 h-[300px]">
      {typeof window !== "undefined" && (
        <MapContainer
          center={dhakaCenter}
          zoom={13}
          style={{ height: "100%", width: "100%", zIndex: 0 }}
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Optional: Center map on police position if required.
              For now we omit it so it stays centered on Dhaka initially,
              but if we still want it to fly to the police, we can keep it.
              Let's keep it to ensure it focuses on the active incident. */}
          <CenterMap position={policePosition} />

          {/* Police Marker */}
          <Marker
            position={[policePosition.lat, policePosition.lng]}
            icon={policeIcon}
            zIndexOffset={100}
          >
            <Popup>Your Location</Popup>
          </Marker>

          {/* Ambulance Marker */}
          {ambulancePosition && isActive && (
            <Marker
              position={[ambulancePosition.lat, ambulancePosition.lng]}
              icon={getAmbulanceIcon(ambulanceDirection, isActive)}
              zIndexOffset={1000}
            >
              <Popup>Ambulance Approaching</Popup>
            </Marker>
          )}
        </MapContainer>
      )}

      {!isActive && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted/80 z-[1000]">
          <div className="text-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-12 h-12 text-muted-foreground mx-auto mb-2 lucide lucide-map-pin"
            >
              <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 15.003 4 10a8 8 0 0 1 16 0" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <p className="text-muted-foreground font-medium">
              Map Active When Alert
            </p>
          </div>
        </div>
      )}

      <style>{`
        .leaflet-container {
          z-index: 0 !important;
        }
      `}</style>
    </div>
  );
}
