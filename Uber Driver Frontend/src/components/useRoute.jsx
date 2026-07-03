import axios from "axios";
import { useEffect } from "react";
import { useRef } from "react";
import { useState } from "react";

export function useRoute(from, to) {
  const [routeCoords, setRouteCoords] = useState([]);
  const [distanceKm, setDistanceKm] = useState(null);
  const [durationMin, setDurationMin] = useState(null);
  const [loading, setLoading] = useState(false);

  const lastFetchRef = useRef(0);
  const lastFromRef = useRef(null);

  // Pull out primitives so the effect deps are stable across renders
  const fromLat = from?.[0] ?? null;
  const fromLng = from?.[1] ?? null;
  const toLat = to?.[0] ?? null;
  const toLng = to?.[1] ?? null;

  useEffect(() => {
    if (fromLat == null || fromLng == null || toLat == null || toLng == null) {
      setRouteCoords([]);
      return;
    }

    const from = [fromLat, fromLng];
    const to = [toLat, toLng];

    const now = Date.now();
    const moved =
      !lastFromRef.current ||
      calcRoughDist(lastFromRef.current, from) > 0.02; // ~20m

    if (now - lastFetchRef.current < 5000 && !moved) return;

    lastFetchRef.current = now;
    lastFromRef.current = from;

    const controller = new AbortController();

    async function fetchRoute() {
      try {
        setLoading(true);
        const url = `https://router.project-osrm.org/route/v1/driving/${from[1]},${from[0]};${to[1]},${to[0]}?overview=full&geometries=geojson`;
        const res = await axios.get(url, { signal: controller.signal });

        if (res.data.code === "Ok" && res.data.routes?.length) {
          const route = res.data.routes[0];
          const coords = route.geometry.coordinates.map(([lng, lat]) => [
            lat,
            lng,
          ]);
          setRouteCoords(coords);
          setDistanceKm(route.distance / 1000);
          setDurationMin(route.duration / 60);
        }
      } catch (err) {
        if (!axios.isCancel(err)) {
          console.error("Route fetch failed:", err);
        }
      } finally {
        setLoading(false);
      }
    }

    fetchRoute();
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fromLat, fromLng, toLat, toLng]);

  return { routeCoords, distanceKm, durationMin, loading };
}


function calcRoughDist([lat1, lng1], [lat2, lng2]) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}