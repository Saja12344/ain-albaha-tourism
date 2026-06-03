const MAPS_SCRIPT_ID = "google-maps-js";

let loadPromise: Promise<void> | null = null;

export function getGoogleMapsApiKey(): string {
  return import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? "";
}

export function loadGoogleMaps(): Promise<void> {
  const key = getGoogleMapsApiKey();
  if (!key) {
    return Promise.reject(new Error("missing VITE_GOOGLE_MAPS_API_KEY"));
  }

  if (typeof window.google !== "undefined" && window.google.maps) {
    return Promise.resolve();
  }

  if (loadPromise) return loadPromise;

  loadPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById(MAPS_SCRIPT_ID) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("maps script error")), {
        once: true,
      });
      return;
    }

    const cbName = "__ainMapsReady";
    (window as unknown as Record<string, () => void>)[cbName] = () => {
      resolve();
      delete (window as unknown as Record<string, unknown>)[cbName];
    };

    const script = document.createElement("script");
    script.id = MAPS_SCRIPT_ID;
    script.async = true;
    script.defer = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&libraries=places&v=weekly&callback=${cbName}`;
    script.onerror = () => reject(new Error("failed to load Google Maps JS"));
    document.head.appendChild(script);
  });

  return loadPromise;
}
