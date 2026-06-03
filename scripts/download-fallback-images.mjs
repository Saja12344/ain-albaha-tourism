import fs from "fs";
import path from "path";

const outDir = "public/images/web";
fs.mkdirSync(outDir, { recursive: true });

const src = fs.readFileSync("src/data/imageFallbacks.ts", "utf8");
const entries = [...src.matchAll(/"([^"]+)":\s*\n\s*"(https[^"]+)"/g)];

const uniqueUrls = new Map();
for (const [, id, url] of entries) {
  if (!uniqueUrls.has(url)) uniqueUrls.set(url, []);
  uniqueUrls.get(url).push(id);
}

for (const [url, ids] of uniqueUrls) {
  const slug = ids[0];
  const file = path.join(outDir, `${slug}.jpg`);
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "ain-albaha-tourism/1.0" },
    });
    if (!res.ok) throw new Error(`${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(file, buf);
    for (const id of ids) {
      const target = path.join(outDir, `${id}.jpg`);
      if (target !== file) fs.copyFileSync(file, target);
    }
    console.log("ok", slug, buf.length, `(${ids.length} ids)`);
  } catch (e) {
    console.warn("fail", slug, e.message);
  }
}

console.log("done");
