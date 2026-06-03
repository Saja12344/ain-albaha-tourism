import { useState } from "react";
import type { Place } from "../data/places";
import { getPlaceImageSrc, getPlaceImageSources } from "../utils/placeImage";

interface PlaceImageProps {
  place: Place;
  alt: string;
  className?: string;
}

/** صور من الدليل المحلي فقط — بدون Google API (تجنّب الحصة والبطء) */
export function PlaceImage({ place, alt, className }: PlaceImageProps) {
  const sources = getPlaceImageSources(place);
  const [sourceIndex, setSourceIndex] = useState(0);
  const src = getPlaceImageSrc(place, sourceIndex);

  return (
    <img
      key={src}
      src={src}
      alt={alt}
      className={className}
      loading="eager"
      fetchPriority="high"
      decoding="async"
      onError={() => {
        if (sourceIndex < sources.length - 1) {
          setSourceIndex((i) => i + 1);
        }
      }}
    />
  );
}
