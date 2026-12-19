// SPDX-License-Identifier: MIT
// Hand in this Boost X entry: read POSTS.json next to this file and
// write the same post links as dossier.json into the output folder.

import { chmodSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? here;

const parsed = JSON.parse(readFileSync(join(here, "POSTS.json"), "utf8")) as {
  posts?: unknown;
};
if (!Array.isArray(parsed.posts)) throw new Error("POSTS.json needs a posts array");
const posts = parsed.posts.map(String);
for (const link of posts) {
  if (!/^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(link)) {
    throw new Error(`not an X post link: ${link}`);
  }
}

if (posts.length < 1 || posts.length > 4) throw new Error("entry holds 1 to 4 posts");
const dossier = { posts, count: posts.length };
writeFileSync(join(outDir, "dossier.json"), JSON.stringify(dossier, null, 2) + "\n");
try {
  chmodSync(join(outDir, "dossier.json"), 0o644);
} catch {
  // Output folder may belong to the grader; the file is already written.
}
console.log(`dossier.json written with ${dossier.count} posts`);
