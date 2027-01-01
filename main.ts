// Boost X entry: validate POSTS.json and write the post list to entry.txt.
// Node standard library only, no network.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const data = JSON.parse(raw);

if (!data || !Array.isArray(data.posts)) {
  throw new Error("POSTS.json must contain a posts array");
}
const posts = data.posts;
if (posts.length < 1 || posts.length > 4) {
  throw new Error(`expected 1-4 posts, got ${posts.length}`);
}

const pattern = /^https:\/\/(x\.com|twitter\.com)\/[A-Za-z0-9_]+\/status\/\d+$/;
for (const post of posts) {
  if (typeof post !== "string" || !pattern.test(post)) {
    throw new Error(`invalid post URL: ${post}`);
  }
}

if (new Set(posts).size !== posts.length) {
  throw new Error("posts must be distinct");
}

const envDir = (process.env.MAKEFUN_OUTPUT_DIR || "").trim();
const outDir = envDir === "" ? "/output" : envDir;
mkdirSync(outDir, { recursive: true });
const text = posts.join("\n") + "\n";
writeFileSync(join(outDir, "entry.txt"), text, { encoding: "utf8" });
// Order is preserved as listed; duplicates were rejected above.
console.log(`wrote ${posts.length} distinct posts to entry.txt`);
