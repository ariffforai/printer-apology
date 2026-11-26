// The Printer Apology — make.fun entry
// Writes one one-line apology from an office printer to /output/entry.txt.
//
// The line: a deadpan apology for a jam on the last page of a contract,
// with the punch at the end — the printer read the contract first and
// would not sign it either. Concrete scene (last page of the contract),
// printer truth (jams), fresh angle (the printer as a reader, not a victim),
// every word earning its place.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const ENTRY =
  "Sorry I jammed on the last page of your contract. I read it first, and I wouldn't sign it either.";

const OUTPUT_PATH = "/output/entry.txt";
const MAX_CHARS = 120;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Gate pre-checks: the sealed scorer requires UTF-8 text of 1-120
// characters, not only whitespace, written as a single line.
const charCount = [...ENTRY].length;
if (charCount < 1 || charCount > MAX_CHARS) {
  fail(`entry is ${charCount} characters, must be 1-${MAX_CHARS}`);
}
if (ENTRY.trim().length === 0) {
  fail("entry is only whitespace");
}
if (ENTRY.includes("\n") || ENTRY.includes("\r")) {
  fail("entry must be a single line");
}
if (ENTRY.endsWith("\n")) {
  fail("entry must not end with a trailing newline");
}
// Byte gate: the final tie-break is on fewer bytes, so the entry must be
// pure ASCII (bytes === characters) and short. Any non-ASCII character
// would cost extra bytes for no extra joke.
const byteCount = Buffer.byteLength(ENTRY, "utf8");
for (const ch of ENTRY) {
  if (ch.codePointAt(0)! > 127) {
    fail(`entry contains non-ASCII character ${JSON.stringify(ch)}`);
  }
}
if (byteCount !== charCount) {
  fail(`entry is ${byteCount} bytes but ${charCount} characters`);
}

mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
writeFileSync(OUTPUT_PATH, ENTRY, "utf8");

// Read-back round-trip verification: the file on disk must be
// byte-identical to the literal above.
const readBack = readFileSync(OUTPUT_PATH, "utf8");
if (readBack !== ENTRY) {
  fail("read-back mismatch: /output/entry.txt differs from the entry");
}
const readBackChars = [...readBack].length;
if (readBackChars !== charCount) {
  fail(`read-back is ${readBackChars} characters, expected ${charCount}`);
}
if (readBack.trim().length === 0 || readBack.includes("\n")) {
  fail("read-back failed the single-line / non-whitespace gate");
}

console.log(
  `wrote ${charCount} characters (${byteCount} bytes) to ${OUTPUT_PATH}`,
);
console.log(
  `verified: read-back matches, ${readBackChars} characters, single line, no trailing newline`,
);
