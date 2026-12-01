import { spawnSync } from "node:child_process";
import { readFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";

mkdirSync("/output", { recursive: true });

function runOnce() {
  const r = spawnSync("node", ["main.ts"], { encoding: "utf8" });
  if (r.status !== 0) {
    console.error("main.ts failed:", r.stderr);
    process.exit(1);
  }
  const buf = readFileSync("/output/entry.txt");
  const text = buf.toString("utf8");
  const hash = createHash("sha256").update(buf).digest("hex");
  const bytes = buf.length;
  const hasTrailingNewline = buf[buf.length - 1] === 0x0a;
  return { text, hash, bytes, hasTrailingNewline };
}

const a = runOnce();
const b = runOnce();

console.log("ENTRY LINE:", a.text);
console.log("CHAR COUNT:", a.text.length);
console.log("BYTE COUNT:", a.bytes);
console.log("TRAILING NEWLINE:", a.hasTrailingNewline);
console.log("SHA256 #1:", a.hash);
console.log("SHA256 #2:", b.hash);

let ok = true;
const errors = [];
if (a.text.length < 1 || a.text.length > 159) { errors.push(`bad length ${a.text.length}`); ok = false; }
if (!Buffer.from(a.text, "utf8").toString("utf8")) { errors.push("not valid utf8"); ok = false; }
if (/\r|\n/.test(a.text)) { errors.push("not a single line"); ok = false; }
if (a.hasTrailingNewline) { errors.push("has trailing newline"); ok = false; }
if (a.hash !== b.hash) { errors.push("runs not byte-identical"); ok = false; }
if (ok) {
  console.log("VERIFY: PASS");
} else {
  console.log("VERIFY: FAIL —", errors.join("; "));
  process.exit(1);
}