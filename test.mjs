// test.mjs — checks main.ts output against the sealed scorer's gate:
// entry.txt must be UTF-8 text of 1 to 120 characters, not only whitespace,
// and a single line. Run: node test.mjs
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const EXPECTED =
  "My dog didn't eat my draft; he read it, sighed, and now I need 48 hours to earn back his respect.";

const outDir = mkdtempSync(join(tmpdir(), "excuse-test-"));
let failed = 0;
try {
execFileSync(process.execPath, ["main.ts"], {
  env: { ...process.env, OUTPUT_DIR: outDir },
  stdio: "inherit",
});

const entryPath = join(outDir, "entry.txt");
const checks = [];
const fail = (name, detail) => checks.push({ name, ok: false, detail });
const pass = (name, detail) => checks.push({ name, ok: true, detail });

if (!existsSync(entryPath)) {
  fail("entry.txt exists", "file was not created");
} else {
  const raw = readFileSync(entryPath);
  const text = raw.toString("utf8");
  // Round-trip check: valid UTF-8 (no replacement chars from decoding).
  if (text.includes("\uFFFD")) fail("valid UTF-8", "replacement character found");
  else pass("valid UTF-8", "decodes cleanly");

  const body = text.replace(/\n$/, ""); // allow one trailing newline
  if (body !== EXPECTED) fail("exact line", `got: ${JSON.stringify(body)}`);
  else pass("exact line", "matches C01 winner");

  if (body.includes("\n") || body.includes("\r"))
    fail("single line", "contains a line break");
  else pass("single line", "no line breaks");

  const len = [...body].length; // character count, not bytes
  if (len < 1 || len > 120) fail("1–120 characters", `length is ${len}`);
  else pass("1–120 characters", `length is ${len}`);

  if (body.trim().length === 0) fail("not only whitespace", "blank");
  else pass("not only whitespace", "has content");

  console.log(`Raw file bytes: ${raw.length} (incl. trailing newline: ${text.endsWith("\n")})`);
}

let failedCount = 0;
for (const c of checks) {
  console.log(`${c.ok ? "PASS" : "FAIL"}  ${c.name} — ${c.detail}`);
  if (!c.ok) failedCount++;
}
console.log(failedCount === 0 ? `All ${checks.length} checks passed.` : `${failedCount} check(s) failed.`);
failed = failedCount;
} finally {
  rmSync(outDir, { recursive: true, force: true });
}
process.exit(failed === 0 ? 0 : 1);
