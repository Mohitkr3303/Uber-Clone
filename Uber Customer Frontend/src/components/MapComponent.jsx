import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import { useEffect, useState } from "react";
import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine";

// ---------------- ICONS ----------------

function createIcon(emoji, size = 40) {
  return L.divIcon({
    html: `
      <div style="
        font-size:${size}px;
        display:flex;
        justify-content:center;
        align-items:center;
      ">
        ${emoji}
      </div>
    `,
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
  });
}

const pickupIcon = createIcon("📍", 40);

const destinationIcon = createIcon("🏁", 40);

const driverIcon = createIcon("🏍️", 35);

// ---------------- LOCATION MARKER ----------------

function LocationMarker({ position, setPosition, onLocationFound }) {
  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;

      const newPos = [lat, lng];

      setPosition(newPos);

      if (onLocationFound) {
        onLocationFound(newPos);
      }
    },
  });

  return position ? (
    <Marker position={position} icon={pickupIcon} zIndexOffset={3000}>
      <Popup>Selected Location</Popup>
    </Marker>
  ) : null;
}

// ---------------- ROUTE MACHINE ----------------

function RouteMachine({ pickup, destination, driverLocation, rideStatus }) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    // remove old route
    if (map._routingControl) {
      map.removeControl(map._routingControl);
    }

    let waypoints = [];
    let routeColor = "green";

    // DRIVER -> PICKUP
    if (driverLocation && pickup) {
      waypoints = [
        L.latLng(driverLocation.lat, driverLocation.lng),
        L.latLng(pickup[0], pickup[1]),
      ];

      routeColor = "blue";
    }

    // PICKUP -> DESTINATION
    else if (pickup && destination) {
      waypoints = [
        L.latLng(pickup[0], pickup[1]),
        L.latLng(destination[0], destination[1]),
      ];

      routeColor = "green";
    }

    if (waypoints.length < 2) return;

    const routingControl = L.Routing.control({
      waypoints,

      routeWhileDragging: false,

      addWaypoints: false,

      draggableWaypoints: false,

      fitSelectedRoutes: true,

      show: false,

      createMarker: () => null,

      lineOptions: {
        styles: [
          {
            color: routeColor,
            weight: 6,
            opacity: 0.8,
          },
        ],
      },
    }).addTo(map);

    map._routingControl = routingControl;

    return () => {
      if (routingControl) {
        map.removeControl(routingControl);
      }
    };
  }, [map, pickup, destination, driverLocation]);

  return null;
}

// ---------------- RECENTER ON CHANGE ----------------
// MapContainer's `center` prop only sets the *initial* view - changing it
// later (e.g. after "Use Current Location" updates pickup) does not move an
// already-mounted map. This mirrors the driver frontend's ChangeMapView,
// keyed off primitive lat/lng so it only fires when the position actually
// changes rather than on every render.
function RecenterOnChange({ lat, lng }) {
  const map = useMap();

  useEffect(() => {
    if (lat == null || lng == null) return;
    map.flyTo([lat, lng], map.getZoom(), {
      animate: true,
      duration: 0.7,
    });
  }, [lat, lng, map]);

  return null;
}

// ---------------- MAP CONTROLS ----------------

function MapControls({ map }) {
  const handleReset = () => {
    if (map) {
      map.flyTo(map.getCenter(), 13);
    }
  };

  return (
    <div className="absolute bottom-4 right-4 z-9999">
      <button
        onClick={handleReset}
        className="bg-white p-3 rounded-xl shadow-lg"
      >
        Reset
      </button>
    </div>
  );
}

// ---------------- MAIN COMPONENT ----------------

function MapComponent({
  position,
  setPosition,
  pickup,
  destination,
  driverLocation,
  showRoute = false,
  height = "400px",
  onLocationFound,
  rideStatus,
}) {
  const center = position || pickup || [28.6139, 77.209];

  const [map, setMap] = useState(null);

  // fit bounds
  useEffect(() => {
    if (!map) return;

    const bounds = [];

    if (pickup) bounds.push(pickup);

    if (destination) bounds.push(destination);

    if (driverLocation) {
      bounds.push([driverLocation.lat, driverLocation.lng]);
    }

    if (bounds.length > 1) {
      map.fitBounds(bounds, {
        padding: [50, 50],
      });
    }
  }, [map, pickup, destination, driverLocation]);

  return (
    <div
      className="relative rounded-xl overflow-hidden shadow-lg"
      style={{
        height,
      }}
    >
      <MapContainer
        center={center}
        zoom={13}
        className="h-full w-full"
        ref={setMap}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap"
        />

        <RecenterOnChange lat={center[0]} lng={center[1]} />

        {/* Click marker */}
        {setPosition && (
          <LocationMarker
            position={position}
            setPosition={setPosition}
            onLocationFound={onLocationFound}
          />
        )}

        {/* Route */}
        {showRoute && (
          <RouteMachine
            pickup={pickup}
            destination={destination}
            driverLocation={driverLocation}
            rideStatus={rideStatus}
          />
        )}

        {/* Pickup */}
        {pickup && (
          <Marker position={pickup} icon={pickupIcon} zIndexOffset={5000}>
            <Popup>Pickup Location</Popup>
          </Marker>
        )}

        {/* Destination */}
        {destination && (
          <Marker
            position={destination}
            icon={destinationIcon}
            zIndexOffset={5000}
          >
            <Popup>Destination</Popup>
          </Marker>
        )}

        {/* Driver */}
        {driverLocation && (
          <Marker
            position={[driverLocation.lat, driverLocation.lng]}
            icon={driverIcon}
            zIndexOffset={6000}
          >
            <Popup>Driver Location</Popup>
          </Marker>
        )}
      </MapContainer>

      {map && <MapControls map={map} />}
    </div>
  );
}

export default MapComponent;
