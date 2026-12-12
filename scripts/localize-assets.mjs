// One-step: download every Lovable-hosted image and repoint the code to local copies.
// Run from project root:  node scripts/localize-assets.mjs
// Safe to re-run. Keeps a backup of each pointer as <name>.asset.json.orig on first run.
import { readdir, readFile, writeFile, mkdir, copyFile, access } from "node:fs/promises";
import { join, dirname, relative } from "node:path";

const ORIGIN = (process.argv[2] || "https://the-event-mafia.lovable.app").replace(/\/$/, "");
const ROOT = "src/assets";
const OUT = "public/media";
const exists = (p) => access(p).then(() => true, () => false);

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (e.name.endsWith(".asset.json")) yield p;
  }
}

let ok = 0, fail = 0;
for await (const file of walk(ROOT)) {
  const meta = JSON.parse(await readFile(file, "utf8"));
  const rel = relative(ROOT, file).replace(/\.asset\.json$/, "").replaceAll("\\", "/");
  const dest = join(OUT, rel);
  const local = "/media/" + rel;
  try {
    if (meta.url === local && (await exists(dest))) { ok++; console.log("SKIP", rel, "(already local)"); continue; }
    const res = await fetch(ORIGIN + meta.url);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const type = res.headers.get("content-type") || "";
    if (!type.startsWith("image/")) throw new Error("not an image: " + type);
    const buf = Buffer.from(await res.arrayBuffer());
    await mkdir(dirname(dest), { recursive: true });
    await writeFile(dest, buf);
    if (!(await exists(file + ".orig"))) await copyFile(file, file + ".orig");
    meta.url = local;
    await writeFile(file, JSON.stringify(meta, null, 2) + "\n");
    ok++; console.log("OK  ", rel, buf.length);
  } catch (err) {
    fail++; console.error("FAIL", rel, String(err));
  }
}
console.log(`\nDone: ${ok} localized, ${fail} failed.`);
process.exit(fail ? 1 : 0);