/**
 * يزيل الهوامش البيضاء من صور الدليل (صفحات PDF كاملة) لظهورها في البطاقات.
 */
import fs from "fs";
import path from "path";
import sharp from "sharp";

const SRC = "public/images/guide";
const OUT = "public/images/guide-trim";

fs.mkdirSync(OUT, { recursive: true });

const files = fs.readdirSync(SRC).filter((f) => /\.(jpe?g|png)$/i.test(f));

for (const file of files) {
  const input = path.join(SRC, file);
  const output = path.join(OUT, file.replace(/\.png$/i, ".jpg"));

  const meta = await sharp(input).metadata();
  const isTallPage = meta.height && meta.width && meta.height / meta.width > 1.4;

  let pipeline = sharp(input);
  if (isTallPage) {
    const trimmed = await sharp(input).trim({ threshold: 12 }).toBuffer();
    const tMeta = await sharp(trimmed).metadata();
    const cropH = Math.max(200, Math.round(tMeta.height * 0.42));
    pipeline = sharp(trimmed).extract({
      left: 0,
      top: 0,
      width: tMeta.width,
      height: Math.min(cropH, tMeta.height),
    });
  }

  await pipeline
    .resize(1200, 800, { fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 85, mozjpeg: true })
    .toFile(output);

  const outMeta = await sharp(output).metadata();
  console.log(`${file} → ${outMeta.width}x${outMeta.height}`);
}

console.log(`Done: ${files.length} images → ${OUT}/`);
