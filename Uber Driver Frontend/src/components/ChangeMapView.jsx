import { useEffect } from "react";
import { useMap } from "react-leaflet";

export function ChangeMapView({ center }) {

    const map = useMap();

    useEffect(() => {

        if (!center) return;

        map.flyTo(center, map.getZoom(), {
            animate: true,
            duration: 0.7,
        });

    }, [center, map]);

    return null;
}