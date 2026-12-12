// Downloads every Lovable-hosted image referenced by src/assets/**/*.asset.json
// into public/media/<same relative path>, and writes a pointer->local URL map.
// Usage (from project root):  node scripts/download-assets.mjs [origin]
// Default origin: https://the-event-mafia.lovable.app  (keep Lovable project live until this succeeds)
import { readdir, readFile, writeFile, mkdir } from "node:fs/promises";
import { join, dirname, relative } from "node:path";

const ORIGIN = (process.argv[2] || "https://the-event-mafia.lovable.app").replace(/\/$/, "");
const ROOT = "src/assets";
const OUT = "public/media";

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (e.name.endsWith(".asset.json")) yield p;
  }
}

const map = {};
let ok = 0, fail = 0;
for await (const file of walk(ROOT)) {
  const meta = JSON.parse(await readFile(file, "utf8"));
  const rel = relative(ROOT, file).replace(/\.asset\.json$/, "").replaceAll("\\", "/");
  const dest = join(OUT, rel);
  try {
    const res = await fetch(ORIGIN + meta.url);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const buf = Buffer.from(await res.arrayBuffer());
    if (meta.size && Math.abs(buf.length - meta.size) > 16) console.warn(`  size differs for ${rel}: got ${buf.length}, expected ${meta.size}`);
    await mkdir(dirname(dest), { recursive: true });
    await writeFile(dest, buf);
    map[meta.url] = "/media/" + rel;
    ok++; console.log("OK  ", rel, buf.length);
  } catch (err) {
    fail++; console.error("FAIL", rel, String(err));
  }
}
await writeFile("scripts/asset-map.json", JSON.stringify(map, null, 2));
console.log(`\nDone: ${ok} downloaded, ${fail} failed. Map written to scripts/asset-map.json`);
process.exit(fail ? 1 : 0);