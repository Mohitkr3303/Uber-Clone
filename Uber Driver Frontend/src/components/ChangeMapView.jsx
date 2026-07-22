import { useEffect } from "react";
import { useMap } from "react-leaflet";

export function ChangeMapView({ center }) {

    const map = useMap();

    // `center` is a new array literal on every parent render (e.g. every GPS
    // tick, chat message, etc.), so watching it directly made this effect
    // fire - and flyTo run - on nearly every render, constantly yanking the
    // map back and making it impossible to pan/zoom. Depend on the
    // primitive lat/lng values instead so it only re-centers when the
    // position actually changes.
    const lat = center?.[0];
    const lng = center?.[1];

    useEffect(() => {

        if (lat == null || lng == null) return;

        map.flyTo([lat, lng], map.getZoom(), {
            animate: true,
            duration: 0.7,
        });

    }, [lat, lng, map]);

    return null;
}