import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import { Typography } from "@material-tailwind/react";

// Fix marker icon issues in Leaflet when using with Webpack/Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// Component to manage dynamic markers
function DynamicMarkers({ dispatches }) {
  const map = useMap();
  const [markers, setMarkers] = useState([]);

  useEffect(() => {
    // Clear existing markers
    markers.forEach((marker) => map.removeLayer(marker));
    setMarkers([]);

    // Add new markers
    const newMarkers = dispatches
      .map((dispatch) => {
        const {
          lastTripPathCoordinate,
          dispatch_code,
          vehicle,
          updated_at,
          created_at,
          id,
        } = dispatch;
        if (
          !lastTripPathCoordinate ||
          !lastTripPathCoordinate.lat ||
          !lastTripPathCoordinate.lng
        )
          return null;
        const lastUpdate =
          lastTripPathCoordinate.updated_at || updated_at || created_at || "";
        const position = [
          lastTripPathCoordinate.lat,
          lastTripPathCoordinate.lng,
        ];
        const marker = L.marker(position).addTo(map);
        marker.bindPopup(
          `<div class="text-sm">
          <strong class="block text-blue-gray-900 mb-1">Dispatch Code:</strong>
          <span class="text-blue-gray-700">${dispatch_code}</span>
          <strong class="block mt-2 text-blue-gray-900 mb-1">Vehicle:</strong>
          <span class="text-blue-gray-700">${
            vehicle?.registration || "N/A"
          }</span>
          <strong class="block mt-2 text-blue-gray-900 mb-1">Last Update:</strong>
          <span class="text-blue-gray-700">
            ${lastUpdate ? new Date(lastUpdate).toLocaleString() : "N/A"}
          </span>
        </div>`
        );
        return marker;
      })
      .filter(Boolean);

    setMarkers(newMarkers);

    // Fit bounds if markers exist
    if (newMarkers.length > 0) {
      const group = new L.featureGroup(newMarkers);
      map.fitBounds(group.getBounds(), { padding: [20, 20] });
    }
  }, [dispatches, map]);

  return null;
}

export function MapWithDispatchMarkers({ dispatches }) {
  const [mapLoaded, setMapLoaded] = useState(false);

  // Use first dispatch for center since all have valid coordinates
  const center =
    dispatches.length > 0
      ? [
          dispatches[0].lastTripPathCoordinate.lat,
          dispatches[0].lastTripPathCoordinate.lng,
        ]
      : [-1.286389, 36.817223];

  return (
    <div className="w-full h-full relative">
      <MapContainer
        center={center}
        zoom={12}
        style={{ width: "100%", height: "100%" }}
        whenCreated={(map) => {
          map.whenReady(() => {
            setMapLoaded(true);
          });
        }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />
        <DynamicMarkers dispatches={dispatches} />
      </MapContainer>
      {!mapLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-10">
          <Typography color="gray" className="text-lg">
            Loading map...
          </Typography>
        </div>
      )}
    </div>
  );
}

export default MapWithDispatchMarkers;
