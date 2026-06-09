import { useEffect } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet-routing-machine";

function RouteMachine({
  pickup,
  destination,
  driverLocation,
}) {
  const map = useMap();

  useEffect(() => {
  if (!map) return;

  const existingControl =
    map._routingControl;

  if (existingControl) {
    map.removeControl(
      existingControl
    );
  }

  let waypoints = [];

  // Driver -> Pickup
  if (
    driverLocation &&
    pickup &&
    rideStatus !==
      "Ride Started"
  ) {
    waypoints = [
      L.latLng(
        driverLocation.lat,
        driverLocation.lng
      ),
      L.latLng(
        pickup[0],
        pickup[1]
      ),
    ];
  }

  // Pickup -> Destination
  else if (
    pickup &&
    destination
  ) {
    waypoints = [
      L.latLng(
        pickup[0],
        pickup[1]
      ),
      L.latLng(
        destination[0],
        destination[1]
      ),
    ];
  }

  if (
    waypoints.length < 2
  )
    return;

  const routingControl =
    L.Routing.control({
      waypoints,

      routeWhileDragging:
        false,

      addWaypoints:
        false,

      draggableWaypoints:
        false,

      fitSelectedRoutes:
        true,

      show: false,

      lineOptions: {
        styles: [
          {
            color:
              driverLocation
                ? "blue"
                : "green",
            weight: 6,
          },
        ],
      },

      createMarker:
        () => null,
    }).addTo(map);

  map._routingControl =
    routingControl;

  return () => {
    if (
      routingControl
    ) {
      map.removeControl(
        routingControl
      );
    }
  };
}, [
  map,
  pickup,
  destination,
  driverLocation,
]);

  return null;
}

export default RouteMachine;