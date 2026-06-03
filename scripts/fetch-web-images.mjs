/**
 * يحمّل صور بديلة من بحث Google (صورة + اسم المكان بالعربي)
 * التشغيل: node scripts/fetch-web-images.mjs
 */
import google from "google-img-scrap";
import fs from "fs";
import path from "path";
import https from "https";
import http from "http";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const outDir = path.join(root, "public/images/web");
const guideDir = path.join(root, "public/images/guide");

const places = JSON.parse(
  fs.readFileSync(path.join(root, "scripts/places-list.json"), "utf8")
);

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const proto = url.startsWith("https") ? https : http;
    proto
      .get(url, { headers: { "User-Agent": "Mozilla/5.0" } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          download(res.headers.location, dest).then(resolve).catch(reject);
          return;
        }
        if (res.statusCode !== 200) {
          reject(new Error(`HTTP ${res.statusCode}`));
          return;
        }
        const file = fs.createWriteStream(dest);
        res.pipe(file);
        file.on("finish", () => file.close(() => resolve(dest)));
      })
      .on("error", reject);
  });
}

function guideExists(guideFile) {
  if (!guideFile) return false;
  const p = path.join(guideDir, path.basename(guideFile));
  return fs.existsSync(p);
}

async function fetchOne(place) {
  const dest = path.join(outDir, `${place.id}.jpg`);
  if (fs.existsSync(dest) && fs.statSync(dest).size > 5000) {
    console.log(`skip ${place.id} (exists)`);
    return `/images/web/${place.id}.jpg`;
  }

  const query = `صورة ${place.nameAr} الباحة`;
  console.log(`search: ${query}`);

  try {
    const results = await google(query, { limit: 5, safeSearch: true });
    for (const r of results) {
      if (!r.url || !/\.(jpe?g|png|webp)/i.test(r.url.split("?")[0])) continue;
      try {
        await download(r.url, dest);
        if (fs.statSync(dest).size > 3000) {
          console.log(`  ok ${place.id} <- ${r.url.slice(0, 60)}...`);
          return `/images/web/${place.id}.jpg`;
        }
      } catch {
        /* try next */
      }
    }
  } catch (e) {
    console.warn(`  fail ${place.id}:`, e.message);
  }
  return null;
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const fallbacks = {};

  for (const p of places) {
    await new Promise((r) => setTimeout(r, 1500));
    const url = await fetchOne(p);
    if (url) fallbacks[p.id] = url;
  }

  fs.writeFileSync(
    path.join(root, "src/data/imageFallbacks.json"),
    JSON.stringify(fallbacks, null, 2)
  );
  console.log("done", Object.keys(fallbacks).length, "fallbacks");
}

main();
