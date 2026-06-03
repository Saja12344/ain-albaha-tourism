export function googleMapsUrl(name: string, placeId?: string): string {
  const label = encodeURIComponent(`${name}, Al-Baha, Saudi Arabia`);
  if (placeId) {
    return `https://www.google.com/maps/search/?api=1&query=${label}&query_place_id=${encodeURIComponent(placeId)}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${label}`;
}
