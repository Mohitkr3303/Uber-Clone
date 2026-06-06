import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
  Polyline,
} from "react-leaflet";
import L from "leaflet";
import { renderToString } from "react-dom/server";
import { FaMotorcycle, FaMapMarkerAlt } from "react-icons/fa";
import { MdLocationPin, MdMyLocation } from "react-icons/md";
import { useEffect, useState } from "react";
import "leaflet/dist/leaflet.css";

function createIcon(icon, size = 40, className = "custom-marker") {
  return L.divIcon({
    html: renderToString(icon),
    className: className,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size / 2],
  });
}

const pickupIcon = createIcon(
  <div className="relative">
    <MdLocationPin size={45} color="#10b981" />
    <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
  </div>
);

const destinationIcon = createIcon(
  <div className="relative">
    <MdLocationPin size={45} color="#ef4444" />
    <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></div>
  </div>
);

const driverIcon = createIcon(
  <div className="animate-bounce">
    <FaMotorcycle size={35} color="#3b82f6" />
  </div>
);

function LocationMarker({ position, setPosition, onLocationFound }) {
  const [loading, setLoading] = useState(false);

  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      setPosition([lat, lng]);
      if (onLocationFound) onLocationFound([lat, lng]);
    },
  });

  const getCurrentLocation = (map) => {
    setLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const newPos = [latitude, longitude];
          setPosition(newPos);
          map.flyTo(newPos, 15);
          if (onLocationFound) onLocationFound(newPos);
          setLoading(false);
        },
        (error) => {
          console.error("Error getting location:", error);
          alert("Could not get your current location. Please click on the map to select location.");
          setLoading(false);
        }
      );
    }
  };

  return (
    <>
      {position && (
        <Marker position={position} icon={pickupIcon}>
          <Popup>
            <div className="text-center">
              <p className="font-semibold">Selected Location</p>
              <p className="text-xs text-gray-500">
                Lat: {position[0].toFixed(4)}, Lng: {position[1].toFixed(4)}
              </p>
            </div>
          </Popup>
        </Marker>
      )}
    </>
  );
}

function MapControls({ map }) {
  const handleFitBounds = () => {
    if (map) map.flyTo(map.getCenter(), 13);
  };

  return (
    <div className="absolute bottom-4 right-4 z-[1000] flex gap-2">
      <button
        onClick={handleFitBounds}
        className="bg-white p-2 rounded-lg shadow-lg hover:bg-gray-100 transition-all duration-200"
        title="Reset View"
      >
        <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      </button>
    </div>
  );
}

function MapComponent({
  position,
  setPosition,
  pickup,
  destination,
  driverLocation,
  showRoute = false,
  height = "300px",
  onLocationFound,
}) {
  const center = position || pickup || [28.6139, 77.2090];
  const [map, setMap] = useState(null);

  // Calculate route between pickup and destination
  const routeCoordinates = pickup && destination ? [pickup, destination] : [];

  useEffect(() => {
    if (map && (pickup || destination)) {
      const bounds = [];
      if (pickup) bounds.push(pickup);
      if (destination) bounds.push(destination);
      if (driverLocation) bounds.push([driverLocation.lat, driverLocation.lng]);
      if (bounds.length > 1) {
        map.fitBounds(bounds);
      }
    }
  }, [map, pickup, destination, driverLocation]);

  return (
    <div className="relative rounded-xl overflow-hidden shadow-lg" style={{ height }}>
      <MapContainer
        center={center}
        zoom={13}
        className="h-full w-full"
        whenCreated={setMap}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />

        {setPosition && (
          <LocationMarker
            position={position}
            setPosition={setPosition}
            onLocationFound={onLocationFound}
          />
        )}

        {pickup && (
          <Marker position={pickup} icon={pickupIcon}>
            <Popup>
              <div className="text-center">
                <p className="font-semibold text-green-600">Pickup Location</p>
                <p className="text-xs text-gray-500">Starting point</p>
              </div>
            </Popup>
          </Marker>
        )}

        {destination && (
          <Marker position={destination} icon={destinationIcon}>
            <Popup>
              <div className="text-center">
                <p className="font-semibold text-red-600">Destination</p>
                <p className="text-xs text-gray-500">End point</p>
              </div>
            </Popup>
          </Marker>
        )}

        {driverLocation && (
          <Marker position={[driverLocation.lat, driverLocation.lng]} icon={driverIcon}>
            <Popup>
              <div className="text-center">
                <p className="font-semibold text-blue-600">Driver Location</p>
                <p className="text-xs text-gray-500">Driver is on the way</p>
              </div>
            </Popup>
          </Marker>
        )}

        {showRoute && routeCoordinates.length === 2 && (
          <Polyline
            positions={routeCoordinates}
            color="#3b82f6"
            weight={3}
            opacity={0.7}
            dashArray="5, 10"
          />
        )}
      </MapContainer>
      
      {map && <MapControls map={map} />}
    </div>
  );
}

export default MapComponent;