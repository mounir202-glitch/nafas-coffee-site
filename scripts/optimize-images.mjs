import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const imagesDir = path.join(root, "public", "images");
const originalsDir = path.join(root, "originaux");
fs.mkdirSync(originalsDir, { recursive: true });

const files = fs.readdirSync(imagesDir).filter((f) => /\.(png|jpe?g)$/i.test(f));
if (!files.length) {
  console.log("No PNG/JPG files to optimize in public/images.");
  process.exit(0);
}

for (const file of files) {
  const input = path.join(imagesDir, file);
  const base = file.replace(/\.(png|jpe?g)$/i, "");
  const output = path.join(imagesDir, `${base}.webp`);
  await sharp(input).webp({ quality: 80 }).toFile(output);
  fs.renameSync(input, path.join(originalsDir, file));
  console.log(`Optimized ${file} -> ${base}.webp`);
}
