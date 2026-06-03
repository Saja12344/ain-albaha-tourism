import type { Place } from "../data/places";
import { googlePlaces } from "../data/googlePlaces";
import { publicUrl } from "./publicUrl";

const PLACEHOLDER = publicUrl("/images/placeholder.svg");

/** مسارات صور الدليل المحلية — بدون مسارات وهمية تُرجع HTML من Vite */
export function getPlaceImageSources(place: Place): string[] {
  const out: string[] = [];

  if (place.image) out.push(publicUrl(place.image));

  const trim = place.image
    .replace("/guide-embed/", "/guide-trim/")
    .replace(/\.jpeg$/i, ".jpg");
  if (trim !== place.image) out.push(publicUrl(trim));

  const fullGuide = place.image
    .replace("/guide-embed/", "/guide/")
    .replace(/\.jpeg$/i, ".jpg");
  if (fullGuide !== place.image) out.push(publicUrl(fullGuide));

  const g = googlePlaces[place.id];
  if (g?.photo) out.push(publicUrl(g.photo));

  if (place.imageFallback?.startsWith("http")) out.push(place.imageFallback);

  out.push(PLACEHOLDER);
  return [...new Set(out)];
}

export function getPlaceImageSrc(place: Place, sourceIndex = 0): string {
  const sources = getPlaceImageSources(place);
  return sources[Math.min(sourceIndex, sources.length - 1)] ?? PLACEHOLDER;
}
