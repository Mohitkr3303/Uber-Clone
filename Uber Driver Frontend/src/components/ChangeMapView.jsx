import { useEffect } from "react";
import { useMap } from "react-leaflet";

export function ChangeMapView({ center }) {
  const map = useMap();

  useEffect(() => {
    map.setView(center);
  }, [center]);

  return null;
}