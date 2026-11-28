// DealDrop entry for black-friday-deal-finder-01 (Node 22, standard library
// only). The site itself is the static app/ folder — plain HTML, CSS and
// JavaScript, its 24 deals held in app/data/deals.js, nothing loaded over
// the network — and this program hands it in: it copies app/ and
// screenshots/ from beside this file into the output directory and writes
// /output/dossier.json with the vendored make.fun library, which is what
// the judge reads (screenshots, first-load files and bytes, and source).
// Leave vendor/makefun-frontend.ts untouched: the scorer requires
// dossier.json to be byte for byte what its own copy writes.
//
// Run it locally with MAKEFUN_OUTPUT_DIR set, e.g.:
//   MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader that directory stands in for /output. Serve the site
// for a look with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// The repository root is the directory holding this file.
const repoRoot = fileURLToPath(new URL(".", import.meta.url));

// In the grader this is /output; locally MAKEFUN_OUTPUT_DIR overrides it.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Stage the site and its screenshots into the output directory.
mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, "app"), join(outputDir, "app"), { recursive: true });
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
if (existsSync(join(repoRoot, "screenshots"))) {
  cpSync(join(repoRoot, "screenshots"), join(outputDir, "screenshots"), {
    recursive: true,
  });
}

// Build the dossier with the vendored library, using the scorer's own caps:
// at most 4 screenshots of 256 KiB each, at most 993 files and directories
// in app/ totalling 16 MiB, and 160 KiB of dossier text. The call is
// deterministic — same input bytes, same dossier bytes — so two runs of
// this program write identical output.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);
console.log(`DealDrop entry staged in ${outputDir}`);
