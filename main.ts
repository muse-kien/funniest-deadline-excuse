// funniest-deadline-excuse — main.ts
//
// Writes the entry line for make.fun's "The Funniest Deadline Excuse"
// competition to <OUTPUT_DIR>/entry.txt (default /output).
// The line is the winning one-liner from the content spec: a dog who
// read the draft, judged it, and left the author begging for his respect.
// It is a single line of 97 characters, inside the 1–120 gate.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const EXCUSE =
  "My dog didn't eat my draft; he read it, sighed, and now I need 48 hours to earn back his respect.";

const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), EXCUSE + "\n", "utf8");
console.log(`Wrote entry.txt (${EXCUSE.length} characters) to ${outDir}`);
