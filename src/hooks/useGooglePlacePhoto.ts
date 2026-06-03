import { useEffect, useState } from "react";
import { loadGoogleMaps } from "../utils/loadGoogleMaps";

const cache = new Map<string, string>();

/** صورة المكان من Google Maps (Maps JavaScript API + Places) */
export function useGooglePlacePhoto(placeId: string | undefined): string | null {
  const [url, setUrl] = useState<string | null>(() =>
    placeId ? (cache.get(placeId) ?? null) : null
  );

  useEffect(() => {
    if (!placeId) {
      setUrl(null);
      return;
    }

    const cached = cache.get(placeId);
    if (cached) {
      setUrl(cached);
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        await loadGoogleMaps();
        const { Place } = (await window.google.maps.importLibrary(
          "places"
        )) as google.maps.PlacesLibrary;

        const place = new Place({ id: placeId });
        await place.fetchFields({ fields: ["photos"] });

        const photo = place.photos?.[0];
        if (!photo || cancelled) return;

        const uri = photo.getURI({ maxHeight: 520, maxWidth: 900 });
        cache.set(placeId, uri);
        setUrl(uri);
      } catch (err) {
        if (import.meta.env.DEV) {
          console.warn(`[Google photo] ${placeId}:`, err);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [placeId]);

  return url;
}
