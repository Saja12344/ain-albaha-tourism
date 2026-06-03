/**
 * يبني src/data/imageFallbacks.ts من ويكيبيديا ثم بحث صور (إن توفّر)
 * node scripts/build-image-fallbacks.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const places = JSON.parse(
  fs.readFileSync(path.join(root, "scripts/places-list.json"), "utf8")
);

const wikiTitles = {
  "park-raghadan": "Raghadan_Forest",
  "view-thee-ain": "Thee_Ain",
  "heritage-bukhrouch": "Thee_Ain",
};

async function wikiImage(title, lang = "en") {
  const url = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const src = data.thumbnail?.source;
    if (!src) return null;
    return src.replace(/\/(\d+)px-/, "/1280px-");
  } catch {
    return null;
  }
}

async function googleImage(query) {
  try {
    const { GOOGLE_IMG_SCRAP } = await import("google-img-scrap");
    const data = await GOOGLE_IMG_SCRAP({ search: `صورة ${query} الباحة`, limit: 5 });
    const hit = data.result?.find((r) => r.url && /\.(jpe?g|png|webp)/i.test(r.url));
    return hit?.url ?? null;
  } catch {
    return null;
  }
}

async function resolve(place) {
  if (wikiTitles[place.id]) {
    const w = await wikiImage(wikiTitles[place.id]);
    if (w) return w;
  }
  const g = await googleImage(place.nameAr);
  if (g) return g;
  const w2 = await wikiImage(place.nameEn.replace(/ /g, "_"));
  return w2;
}

async function main() {
  const fallbacks = {};
  for (const p of places) {
    process.stdout.write(`${p.id}... `);
    const url = await resolve(p);
    if (url) {
      fallbacks[p.id] = url;
      console.log("ok");
    } else {
      console.log("skip");
    }
    await new Promise((r) => setTimeout(r, 800));
  }

  const lines = [
    "/** Auto-generated — run: node scripts/build-image-fallbacks.mjs */",
    "export const imageFallbacks: Record<string, string> = {",
    ...Object.entries(fallbacks).map(
      ([k, v]) => `  "${k}":\n    "${v}",`
    ),
    "};",
    "",
  ];
  fs.writeFileSync(path.join(root, "src/data/imageFallbacks.ts"), lines.join("\n"));
  console.log("wrote", Object.keys(fallbacks).length, "entries");
}

main();
