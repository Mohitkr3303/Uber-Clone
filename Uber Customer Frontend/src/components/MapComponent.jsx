import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
} from "react-leaflet";

function MapComponent({
  pickup,
  destination,
  driverLocation,
}) {
  const center =
    pickup || [
      28.6139,
      77.2090,
    ];

  return (
    <MapContainer
      center={center}
      zoom={13}
      className="h-[400px] w-full rounded-2xl"
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* Pickup */}
      {pickup && (
        <Marker
          position={pickup}
        >
          <Popup>
            Pickup
          </Popup>
        </Marker>
      )}

      {/* Destination */}
      {destination && (
        <Marker
          position={
            destination
          }
        >
          <Popup>
            Destination
          </Popup>
        </Marker>
      )}

      {/* Driver */}
      {driverLocation && (
        <Marker
          position={[
            driverLocation.lat,
            driverLocation.lng,
          ]}
        >
          <Popup>
            Driver Live
            Location
          </Popup>
        </Marker>
      )}
    </MapContainer>
  );
}

export default MapComponent;