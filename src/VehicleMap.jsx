import React, { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Polyline, Marker, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const INITIAL_CENTER = [17.385044, 78.486671];

// Auto-focus map when vehicle moves
function AutoPan({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) map.setView(position, map.getZoom(), { animate: true });
  }, [position, map]);
  return null;
}

// Calculate speed (Haversine formula)
function calculateSpeedKmH(index, route) {
  if (index <= 0 || index >= route.length) return 0;
  const p1 = route[index - 1];
  const p2 = route[index];
  const R = 6371;
  const dLat = ((p2.lat - p1.lat) * Math.PI) / 180;
  const dLng = ((p2.lng - p1.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(p1.lat * Math.PI / 180) *
      Math.cos(p2.lat * Math.PI / 180) *
      Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  const timeDiff = (new Date(p2.timestamp) - new Date(p1.timestamp)) / 3600000;
  return timeDiff > 0 ? (distance / timeDiff).toFixed(2) : 0;
}

export default function VehicleMap() {
  const [routeData, setRouteData] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await fetch("/dummy-route.json");
        const data = await res.json();
        setRouteData(
          data.map((p) => ({
            lat: p.latitude,
            lng: p.longitude,
            timestamp: p.timestamp,
          }))
        );
      } catch (err) {
        console.error("Failed to load route data", err);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    if (isPlaying && routeData.length > 0) {
      intervalRef.current = setInterval(() => {
        setCurrentIndex((prev) =>
          prev < routeData.length - 1 ? prev + 1 : prev
        );
      }, 500); // smoother movement
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isPlaying, routeData]);

  const togglePlay = () => setIsPlaying((p) => !p);
  const reset = () => {
    clearInterval(intervalRef.current);
    setIsPlaying(false);
    setCurrentIndex(0);
  };

  const currentPosition = routeData[currentIndex] || routeData[0];
  const fullRoute = routeData.map((p) => [p.lat, p.lng]);
  const traveledRoute = routeData
    .slice(0, currentIndex + 1)
    .map((p) => [p.lat, p.lng]);
  const progress = routeData.length
    ? ((currentIndex / (routeData.length - 1)) * 100).toFixed(1)
    : 0;
  const speed = calculateSpeedKmH(currentIndex, routeData);

  const vehicleIcon = L.divIcon({
    html: `
      <div style="
        width: 18px; height: 18px;
        background: linear-gradient(135deg, #ff0000, #ff6666);
        border-radius: 50%;
        border: 2px solid white;
        box-shadow: 0 0 15px rgba(255, 0, 0, 0.8);
        animation: pulse 1.5s infinite;
      "></div>
    `,
    className: "",
    iconSize: [20, 20],
  });

  return (
    <div className="relative h-screen w-full bg-gray-100">
      <MapContainer
        center={INITIAL_CENTER}
        zoom={15}
        scrollWheelZoom
        className="h-full w-full rounded-2xl shadow-xl"
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {fullRoute.length > 0 && (
          <Polyline
            positions={fullRoute}
            pathOptions={{ color: "#a3a3a3", weight: 3, opacity: 0.4 }}
          />
        )}
        {traveledRoute.length > 1 && (
          <Polyline
            positions={traveledRoute}
            pathOptions={{
              color: "#2563eb",
              weight: 5,
              opacity: 0.9,
            }}
          />
        )}
        {currentPosition && (
          <>
            <Marker
              position={[currentPosition.lat, currentPosition.lng]}
              icon={vehicleIcon}
            />
            <AutoPan position={[currentPosition.lat, currentPosition.lng]} />
          </>
        )}
      </MapContainer>

      {/* Glassy Control Panel */}
      <div className="absolute top-6 right-6 bg-white/30 backdrop-blur-xl border border-white/40 shadow-[0_4px_30px_rgba(0,0,0,0.1)] rounded-2xl p-6 w-80 transition-all">
        <h2 className="text-lg font-bold text-gray-800 mb-4">
          🚗 Vehicle Tracker
        </h2>

        <div className="text-sm space-y-2">
          <p>
            <span className="font-semibold text-gray-700">Latitude:</span>{" "}
            {currentPosition?.lat?.toFixed(5)}
          </p>
          <p>
            <span className="font-semibold text-gray-700">Longitude:</span>{" "}
            {currentPosition?.lng?.toFixed(5)}
          </p>
          <p>
            <span className="font-semibold text-gray-700">Speed:</span>{" "}
            <span className="text-green-600 font-bold">{speed} km/h</span>
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-2 bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-500 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex justify-center mt-6 space-x-4">
          <button
            onClick={togglePlay}
            className={`h-12 w-12 flex items-center justify-center rounded-full shadow-md text-white font-semibold transition-all duration-300 ${
              isPlaying
                ? "bg-red-500 hover:bg-red-600"
                : "bg-green-500 hover:bg-green-600"
            }`}
          >
            {isPlaying ? "❚❚" : "▶"}
          </button>
          <button
            onClick={reset}
            className="h-12 w-12 flex items-center justify-center rounded-full bg-gray-100 text-gray-800 hover:bg-gray-200 shadow-md transition-all"
          >
            ⟳
          </button>
        </div>
      </div>
    </div>
  );
}
