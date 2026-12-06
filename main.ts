// Hot Take — writes one controversial-but-true take on AI coding agents,
// one sentence, to /output/entry.txt. The line is 140 characters:
// your AI coding agent would rather write 500 new lines than delete 10
// old ones, because adding code is the only edit it never has to justify.
// The hot idea is deletion aversion: agents default to additive edits and
// avoid deletions, since deleting risks breaking something while adding
// never needs a justification. The field at study time (50 newest titles)
// is saturated with review-bottleneck lines ("PR review now takes longer
// than writing it"), bad-code-faster lines ("makes your sloppy thinking
// ship ten times faster") and the vague junior-developer framing — while
// deletion, the 500-vs-10 numbers and "never has to justify" have 0 uses.
// Node 22 standard library only; MAKEFUN_OUTPUT_DIR stands in for
// /output outside the grader. Run: MAKEFUN_OUTPUT_DIR=out node main.ts
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "Your AI coding agent would rather write 500 new lines than delete 10 old ones, because adding code is the only edit it never has to justify.";

const GATE_MIN = 1;
const GATE_MAX = 199;

// The gate only accepts 1-199 characters of non-blank UTF-8 text, so
// refuse to write anything that would fail it instead of submitting an
// invalid entry. The line is plain ASCII, exactly 140 characters, so its
// byte length equals its character length (140). No trailing newline: the
// file must be exactly the 140-character line, one sentence with a single
// full stop at the end.
if (LINE.length < GATE_MIN || LINE.length > GATE_MAX || !/\S/.test(LINE)) {
  throw new Error(`line is ${LINE.length} characters; the gate needs ${GATE_MIN}-${GATE_MAX}`);
}
if (LINE.includes("\n")) {
  throw new Error("line must not contain a newline");
}
if (LINE !== LINE.trim()) {
  throw new Error("line must not start or end with whitespace");
}
if (Buffer.byteLength(LINE, "utf8") !== LINE.length) {
  throw new Error("line must be plain ASCII so bytes equal characters");
}
if (!/[.!?]$/.test(LINE)) {
  throw new Error("line must end with sentence punctuation");
}
if ((LINE.match(/\./g) || []).length !== 1) {
  throw new Error("line must be exactly one sentence");
}
if (LINE.includes("  ")) {
  throw new Error("line must not contain double spaces");
}

// Verifies the written file back byte-for-byte: the grader reads
// /output/entry.txt as-is, so what lands on disk must be exactly LINE —
// no trailing newline, no re-encoding, no extra whitespace. A mismatch
// here means the program must fail loudly instead of submitting a
// different text than the one it verified.
function verifyEntry(written: string): void {
  if (written !== LINE) {
    throw new Error("read-back failed: entry.txt does not match LINE byte-for-byte");
  }
  if ([...written].length !== 140 || Buffer.byteLength(written, "utf8") !== 140) {
    throw new Error("read-back failed: entry must be exactly 140 characters / 140 bytes");
  }
}

// Stricter design check on top of the gate: the hot take only works as a
// deletion-aversion claim with its concrete numbers in place — 500 new
// lines against 10 old ones, and the justification punch at the end — and
// it must not fall back on any of the field's saturated patterns (review
// bottleneck, bad-code-faster, junior developer, "10x engineer"), which
// the study found across the 50 newest titles. Refuse any edit that drops
// the numbers, moves the punch off the ending, or borrows a saturated angle.
function verifyDesign(line: string): void {
  const REQUIRED = ["500 new lines", "delete 10 old ones", "never has to justify"];
  for (const part of REQUIRED) {
    if (!line.includes(part)) {
      throw new Error(`design failed: line must keep "${part}"`);
    }
  }
  if (!line.endsWith("never has to justify.")) {
    throw new Error("design failed: punch must stay anchored on the ending");
  }
  const SATURATED = ["review", "junior developer", "10x", "sloppy", "faster", "ship"];
  for (const word of SATURATED) {
    if (line.toLowerCase().includes(word)) {
      throw new Error(`design failed: line must not reuse saturated pattern: ${word}`);
    }
  }
  const words = line.split(" ").filter((w) => w.length > 0);
  if (words.length < 15 || words.length > 40) {
    throw new Error("design failed: line must be a single well-formed sentence of 15-40 words");
  }
  if (/sometimes|usually|often|maybe|perhaps|kind of|sort of/i.test(line)) {
    throw new Error("design failed: line must not hedge");
  }
}

verifyDesign(LINE);

const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(join(OUT_DIR, "entry.txt"), LINE, "utf8");

verifyEntry(readFileSync(join(OUT_DIR, "entry.txt"), "utf8"));
