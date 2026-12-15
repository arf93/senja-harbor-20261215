// SENJA HARBOR build entry (make.fun).
// Copies game/ and screenshots/ into the output directory and writes a
// dossier.json describing the entry, using the vendored make.fun kit.
// Node 22 standard library only; paths resolve from this file's location,
// never from the process working directory. The build is deterministic:
// two runs into two directories produce byte-identical output.

import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The grader mounts /output itself: never remove or recreate it, only
// clear the entries inside it.
mkdirSync(outputDir, { recursive: true });
for (const entry of readdirSync(outputDir)) {
  rmSync(join(outputDir, entry), { recursive: true, force: true });
}
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), {
  recursive: true,
});

const dossier = buildDossier(outputDir, {
  text_max_bytes: 4 * 1024 * 1024,
  screenshots: { max: 8, max_bytes: 256 * 1024 },
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`SENJA HARBOR built into ${outputDir} (dossier ${dossier.length} bytes)`);
