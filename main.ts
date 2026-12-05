// Indonesia in One Line — entry program.
// Writes the entry line to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output).
// Runs as `node main.ts` from any working directory.

import {
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";

const ENTRY =
  "Dawn on Mount Bromo: the sea of sand turns gold beneath your boots while sulfur smoke curls from the crater — one cheap flight, and that sunrise is yours.";

// Gate: 1–280 characters (code points), not only white space, no control chars.
function validateEntry(text: string): number {
  const chars = [...text];
  const length = chars.length;
  if (length < 1 || length > 280) {
    throw new Error(`Entry must be 1–280 characters, got ${length}`);
  }
  if (text.trim().length === 0) {
    throw new Error("Entry must not be only white space");
  }
  for (const ch of chars) {
    const code = ch.codePointAt(0)!;
    if (code < 0x20 && ch !== "\n" && ch !== "\t") {
      throw new Error(`Entry contains control character U+${code.toString(16)}`);
    }
  }
  return length;
}

// Atomic write: write to a temp file in the same directory, then rename,
// then read back and verify the round trip byte for byte.
function writeEntryAtomic(dir: string, text: string): void {
  const target = join(dir, "entry.txt");
  const tmp = join(dir, `.entry.txt.tmp-${process.pid}`);
  writeFileSync(tmp, text, "utf8");
  renameSync(tmp, target);
  const roundTrip = readFileSync(target, "utf8");
  if (roundTrip !== text) {
    throw new Error("Round-trip verification failed: entry.txt differs");
  }
}

const length = validateEntry(ENTRY);
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");
mkdirSync(outputDir, { recursive: true });
writeEntryAtomic(outputDir, ENTRY);
console.log(`Wrote entry.txt (${length} characters) to ${outputDir}`);
