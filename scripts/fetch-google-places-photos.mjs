/**
 * يجلب معرفات Google Maps + صور الأماكن (إن وُجدت في الحساب).
 * npm run images:google
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const outDir = path.join(root, "public/images/google");
const metaPath = path.join(root, "src/data/googlePlaces.ts");

function loadEnv() {
  const envFile = path.join(root, ".env");
  if (!fs.existsSync(envFile)) return;
  for (const line of fs.readFileSync(envFile, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

function loadPlaces() {
  const list = JSON.parse(
    fs.readFileSync(path.join(root, "scripts/places-list.json"), "utf8")
  );
  const src = fs.readFileSync(path.join(root, "src/data/places.ts"), "utf8");
  const coords = {};
  for (const m of src.matchAll(
    /id:\s*"([^"]+)"[\s\S]*?lat:\s*([\d.-]+),\s*\n\s*lng:\s*([\d.-]+)/g
  )) {
    coords[m[1]] = { lat: +m[2], lng: +m[3] };
  }
  return list.map((p) => ({ ...p, ...coords[p.id] }));
}

async function searchPlace(apiKey, query, lat, lng) {
  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask":
        "places.id,places.photos,places.displayName,places.googleMapsUri,places.location",
    },
    body: JSON.stringify({
      textQuery: query,
      languageCode: "ar",
      regionCode: "SA",
      maxResultCount: 1,
      locationBias: {
        circle: { center: { latitude: lat, longitude: lng }, radius: 15000 },
      },
    }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`searchText ${res.status}: ${err.slice(0, 180)}`);
  }
  return res.json();
}

async function placeDetails(apiKey, placeId) {
  const id = placeId.replace(/^places\//, "");
  const res = await fetch(`https://places.googleapis.com/v1/places/${id}`, {
    headers: {
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": "id,photos,displayName,googleMapsUri",
    },
  });
  if (!res.ok) return null;
  return res.json();
}

async function downloadPlacePhoto(apiKey, photoName, dest) {
  const url = `https://places.googleapis.com/v1/${photoName}/media?maxHeightPx=800&maxWidthPx=1200&key=${apiKey}`;
  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok) throw new Error(`place photo ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 4000) throw new Error("photo too small");
  fs.writeFileSync(dest, buf);
}

async function downloadStreetView(apiKey, lat, lng, dest) {
  const url = new URL("https://maps.googleapis.com/maps/api/streetview");
  url.searchParams.set("size", "800x500");
  url.searchParams.set("location", `${lat},${lng}`);
  url.searchParams.set("fov", "90");
  url.searchParams.set("pitch", "0");
  url.searchParams.set("key", apiKey);
  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok) return false;
  const buf = Buffer.from(await res.arrayBuffer());
  const text = buf.slice(0, 80).toString("utf8");
  if (text.includes("not activated") || text.includes("ZERO_RESULTS") || buf.length < 4000) {
    return false;
  }
  fs.writeFileSync(dest, buf);
  return true;
}

async function downloadStaticMap(apiKey, lat, lng, dest) {
  const url = new URL("https://maps.googleapis.com/maps/api/staticmap");
  url.searchParams.set("center", `${lat},${lng}`);
  url.searchParams.set("zoom", "16");
  url.searchParams.set("size", "800x500");
  url.searchParams.set("maptype", "satellite");
  url.searchParams.set("markers", `color:red|${lat},${lng}`);
  url.searchParams.set("key", apiKey);
  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok) return false;
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 2000 || buf.slice(0, 20).toString("utf8").includes("not activated")) {
    return false;
  }
  fs.writeFileSync(dest, buf);
  return true;
}

async function fetchOne(apiKey, place) {
  const dest = path.join(outDir, `${place.id}.jpg`);
  const query = `${place.nameAr} الباحة السعودية`;
  const lat = place.lat ?? 20.012;
  const lng = place.lng ?? 41.467;

  const data = await searchPlace(apiKey, query, lat, lng);
  const hit = data.places?.[0];
  if (!hit?.id) return null;

  const placeId = hit.id.replace(/^places\//, "");
  const meta = {
    placeId,
    displayName: hit.displayName?.text ?? place.nameAr,
  };

  let photoName = hit.photos?.[0]?.name;
  if (!photoName) {
    const details = await placeDetails(apiKey, placeId);
    photoName = details?.photos?.[0]?.name;
  }

  let imageSource = null;
  if (photoName) {
    try {
      await downloadPlacePhoto(apiKey, photoName, dest);
      imageSource = "place-photo";
    } catch {
      /* fall through */
    }
  }

  if (!imageSource) {
    if (await downloadStreetView(apiKey, lat, lng, dest)) imageSource = "street-view";
    else if (await downloadStaticMap(apiKey, lat, lng, dest)) imageSource = "static-map";
  }

  if (imageSource) {
    meta.photo = `/images/google/${place.id}.jpg`;
    meta.imageSource = imageSource;
  }

  return meta;
}

function writeMeta(meta) {
  const lines = [
    "/** Auto-generated — run: npm run images:google */",
    "export interface GooglePlaceMeta {",
    "  placeId: string;",
    "  displayName?: string;",
    "  photo?: string;",
    "  imageSource?: string;",
    "}",
    "",
    "export const googlePlaces: Record<string, GooglePlaceMeta> = {",
    ...Object.entries(meta).map(([id, v]) => {
      const parts = [`placeId: "${v.placeId}"`];
      if (v.displayName) parts.push(`displayName: ${JSON.stringify(v.displayName)}`);
      if (v.photo) parts.push(`photo: "${v.photo}"`);
      if (v.imageSource) parts.push(`imageSource: "${v.imageSource}"`);
      return `  "${id}": { ${parts.join(", ")} },`;
    }),
    "};",
    "",
  ];
  fs.writeFileSync(metaPath, lines.join("\n"));
}

function loadCachedIds() {
  const cachePath = path.join(root, "src/data/googlePlaces.ts");
  if (!fs.existsSync(cachePath)) return {};
  const src = fs.readFileSync(cachePath, "utf8");
  const cache = {};
  for (const m of src.matchAll(
    /"([^"]+)":\s*\{\s*placeId:\s*"([^"]+)"(?:,\s*displayName:\s*([^,}]+))?/g
  )) {
    cache[m[1]] = {
      placeId: m[2],
      displayName: m[3]?.replace(/^JSON\.stringify\(|\)$|"/g, "") ?? undefined,
    };
  }
  return cache;
}

async function fetchPhotoOnly(apiKey, place, cached) {
  const dest = path.join(outDir, `${place.id}.jpg`);
  const placeId = cached.placeId;
  const meta = {
    placeId,
    displayName: cached.displayName ?? place.nameAr,
  };

  const details = await placeDetails(apiKey, placeId);
  let photoName = details?.photos?.[0]?.name;

  let imageSource = null;
  if (photoName) {
    try {
      await downloadPlacePhoto(apiKey, photoName, dest);
      imageSource = "place-photo";
    } catch {
      /* fall through */
    }
  }

  if (!imageSource) {
    const lat = place.lat ?? 20.012;
    const lng = place.lng ?? 41.467;
    if (await downloadStreetView(apiKey, lat, lng, dest)) imageSource = "street-view";
    else if (await downloadStaticMap(apiKey, lat, lng, dest)) imageSource = "static-map";
  }

  if (imageSource) {
    meta.photo = `/images/google/${place.id}.jpg`;
    meta.imageSource = imageSource;
  }
  return meta;
}

async function main() {
  loadEnv();
  const apiKey = process.env.GOOGLE_MAPS_API_KEY || process.env.VITE_GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    console.error("❌ أضف GOOGLE_MAPS_API_KEY في .env");
    process.exit(1);
  }

  const photosOnly = process.argv.includes("--photos-only");
  fs.mkdirSync(outDir, { recursive: true });
  const places = loadPlaces();
  const cachedIds = loadCachedIds();
  const meta = { ...cachedIds };
  let photos = 0;

  for (const p of places) {
    process.stdout.write(`${p.id}... `);
    try {
      let result;
      if (photosOnly && cachedIds[p.id]?.placeId) {
        result = await fetchPhotoOnly(apiKey, p, cachedIds[p.id]);
      } else if (!photosOnly) {
        result = await fetchOne(apiKey, p);
      } else {
        console.log("skip (no cached id)");
        continue;
      }
      if (result) {
        meta[p.id] = result;
        if (result.photo) {
          photos++;
          console.log(`✓ ${result.imageSource}`);
        } else {
          console.log(`map ✓ — no photos in response`);
        }
      } else {
        console.log("not found");
      }
    } catch (e) {
      console.log("fail:", e.message);
    }
    await new Promise((r) => setTimeout(r, 300));
  }

  writeMeta(meta);
  console.log(
    `\nDone: ${Object.keys(meta).length}/${places.length} places linked, ${photos} images saved.`
  );
  if (photos === 0 && Object.keys(meta).length > 0) {
    console.log(
      "\n⚠️  المفتاح يجد الأماكن لكن بدون صور. اطلب من CNTXT تفعيل:\n" +
        "   • Place Photos (ضمن Places API New)\n" +
        "   • أو Street View Static API + Maps Static API كبديل"
    );
  }
}

main();
