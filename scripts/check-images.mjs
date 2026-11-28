import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const imagesDir = path.join(root, "public", "images");
const dataPath = path.join(root, "src", "data", "images.js");
const src = fs.readFileSync(dataPath, "utf8");

const entries = [];
for (const block of src.split(/\n\s*\{/) .slice(1)) {
  const body = block.split(/\n\s*\},?/)[0];
  const key = body.match(/key:\s*"([^"]+)"/)?.[1];
  const file = body.match(/file:\s*"([^"]+)"/)?.[1];
  if (!key || !file) continue;
  const type = body.match(/type:\s*"([^"]+)"/)?.[1] || (/\.(mp4|webm)$/i.test(file) ? "video" : "image");
  entries.push({ key, type, file });
}

let missing = 0;
let bad = 0;
for (const entry of entries) {
  const file = entry.file;
  const isVideo = entry.type === "video" || /\.(mp4|webm)$/i.test(file);
  const base = file.replace(/\.(webp|jpg|png|mp4|webm)$/i, "");
  const exts = isVideo ? [".mp4", ".webm"] : [".webp", ".jpg", ".png"];
  const found = exts.map((e) => path.join(imagesDir, base + e)).find((p) => fs.existsSync(p));
  if (!found) {
    console.log(`MISSING  ${file}`);
    missing += 1;
    continue;
  }
  const size = fs.statSync(found).size;
  const name = path.basename(found);
  if (isVideo) {
    const buf = fs.readFileSync(found);
    const head = buf.subarray(0, 12).toString("latin1");
    const hasFtyp = head.includes("ftyp");
    const over = size > 8 * 1024 * 1024;
    const invalid = !hasFtyp;
    if (invalid || over) bad += 1;
    const flags = [invalid ? "INVALID" : "OK", over ? "LARGE>8MB" : ""].filter(Boolean).join(" ");
    console.log(`${flags.padEnd(12)} ${name}  ${(size / 1024 / 1024).toFixed(2)} MB`);
  } else {
    const over = size > 500 * 1024;
    if (over) console.log(`LARGE    ${name}  ${(size / 1024).toFixed(1)} KB`);
    else console.log(`OK       ${name}  ${(size / 1024).toFixed(1)} KB`);
  }
}
console.log(`\n${entries.length - missing}/${entries.length} present, ${missing} missing, ${bad} video issue(s)`);
if (missing || bad) process.exitCode = 1;
