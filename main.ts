// One single-line joke giving an excuse for a missed deadline.
// Pure Node.js standard library only; no network, no child processes.
// Deterministic: the same text is written on every run.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const JOKE =
  "I kept the deadline in a tab with 47 other tabs, and it got closed in the great tab purge of Tuesday.";

const outDir = "/output";
const outPath = join(outDir, "entry.txt");

// Validate the joke before writing: 1–200 characters, single line, not only whitespace.
const charCount = [...JOKE].length;
if (charCount < 1 || charCount > 200) {
  console.error(`entry text must be 1–200 characters, got ${charCount}`);
  process.exit(1);
}
if (JOKE.includes("\n") || JOKE.includes("\r")) {
  console.error("entry text must be a single line");
  process.exit(1);
}
if (JOKE.trim().length === 0) {
  console.error("entry text must not be only whitespace");
  process.exit(1);
}
// The entry is that line and nothing else: no picture, no link.
if (/https?:\/\/|www\./i.test(JOKE)) {
  console.error("entry text must not contain a link");
  process.exit(1);
}
if (/\b[\w-]+\.(com|net|org|io|fun|gg|me|co|ly|app|dev)\b/i.test(JOKE)) {
  console.error("entry text must not contain a bare domain");
  process.exit(1);
}
// No control characters: the entry is plain printable text on one line.
if (/[\u0000-\u001f\u007f]/.test(JOKE)) {
  console.error("entry text must not contain control characters");
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(outPath, JOKE, "utf8");

// Read back and verify the written file is byte-identical to the joke:
// same content, same byte length, same character count.
const written = readFileSync(outPath, "utf8");
if (written !== JOKE) {
  console.error("verification failed: /output/entry.txt does not match the joke");
  process.exit(1);
}
const writtenBytes = Buffer.byteLength(written, "utf8");
const expectedBytes = Buffer.byteLength(JOKE, "utf8");
if (writtenBytes !== expectedBytes) {
  console.error(
    `verification failed: /output/entry.txt is ${writtenBytes} bytes, expected ${expectedBytes}`,
  );
  process.exit(1);
}
console.log(
  `Wrote ${charCount} characters (${writtenBytes} bytes) to /output/entry.txt`,
);
