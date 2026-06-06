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

    let routingControl;

    // Driver → Pickup
    if (
      driverLocation &&
      pickup
    ) {
      routingControl =
        L.Routing.control({
          waypoints: [
            L.latLng(
              driverLocation.lat,
              driverLocation.lng
            ),
            L.latLng(
              pickup[0],
              pickup[1]
            ),
          ],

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
                  "blue",
                weight: 5,
              },
            ],
          },

          createMarker:
            () => null,
        }).addTo(map);
    }

    // Pickup → Destination
    else if (
      pickup &&
      destination
    ) {
      routingControl =
        L.Routing.control({
          waypoints: [
            L.latLng(
              pickup[0],
              pickup[1]
            ),
            L.latLng(
              destination[0],
              destination[1]
            ),
          ],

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
                  "green",
                weight: 5,
              },
            ],
          },

          createMarker:
            () => null,
        }).addTo(map);
    }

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