// SPDX-License-Identifier: MIT
// Fastest Bulk IBAN Checksum Validator in Node (make.fun).
// Reads the single /input/<id>.in (one candidate IBAN per line), writes
// "<CC> VALID" / "<CC> INVALID" (or "XX INVALID" when the first two
// non-space characters are not both ASCII letters) per line to
// /output/<id>.out, in order, empty lines included.
//
// One pass over the raw bytes: spaces are skipped, a-z is upper-cased,
// the pattern ^[A-Z]{2}\d{2}[A-Z0-9]+$ and length 15..34 are checked
// position by position, and the ISO 13616 mod-97 is accumulated for the
// rearranged string without building it: the remainder of the tail
// (characters from position 4 on) is combined at end of line with the
// first four characters, whose digit expansion is kept aside. A letter
// contributes two decimal digits (A=10..Z=35), a digit one. Bytes of a
// multi-byte UTF-8 character are never ASCII letters or digits, so such
// a line is invalid and its country code is XX unless both leading
// characters are plain A-Z, exactly as the brief requires.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const file = readdirSync(inDir)[0];
const buf = readFileSync(inDir + '/' + file);
const n = buf.length;

// POW10[k] = 10^k mod 97, for folding the first four characters back in.
const POW10 = [1, 10, 3, 30, 9, 90, 27, 76, 81];

const out = [];
let chunk = '';
let pos = 0;        // non-space characters seen on this line
let c0 = 0, c1 = 0; // first two characters, upper-cased
let bad = false;    // pattern violation on this line
let headVal = 0;    // numeric value of the first four chars' expansion
let headDigits = 0; // how many decimal digits that expansion has
let rem = 0;        // mod-97 remainder of the tail (from position 4)
let lineHasBytes = false;

function endLine() {
  let cc = 'XX';
  if (c0 >= 65 && c0 <= 90 && c1 >= 65 && c1 <= 90) {
    cc = String.fromCharCode(c0, c1);
  }
  let valid = false;
  if (!bad && pos >= 15 && pos <= 34) {
    valid = (rem * POW10[headDigits] + headVal) % 97 === 1;
  }
  chunk += cc + (valid ? ' VALID\n' : ' INVALID\n');
  if (chunk.length >= 65536) { out.push(chunk); chunk = ''; }
  pos = 0; c0 = 0; c1 = 0; bad = false;
  headVal = 0; headDigits = 0; rem = 0; lineHasBytes = false;
}

for (let i = 0; i < n; i++) {
  const b = buf[i];
  if (b === 10) { endLine(); continue; }
  lineHasBytes = true;
  if (b === 32) continue; // spaces are stripped
  let c = b;
  if (c >= 97 && c <= 122) c -= 32; // upper-case a-z
  const isLetter = c >= 65 && c <= 90;
  const isDigit = c >= 48 && c <= 57;
  if (pos === 0) c0 = c;
  else if (pos === 1) c1 = c;
  if (pos < 2) { if (!isLetter) bad = true; }
  else if (pos < 4) { if (!isDigit) bad = true; }
  else if (!isLetter && !isDigit) bad = true;
  // Fold this character's decimal expansion into head or tail.
  if (isDigit) {
    const v = c - 48;
    if (pos < 4) { headVal = headVal * 10 + v; headDigits += 1; }
    else rem = (rem * 10 + v) % 97;
  } else if (isLetter) {
    const v = c - 55; // A=10 .. Z=35
    if (pos < 4) { headVal = headVal * 100 + v; headDigits += 2; }
    else rem = (rem * 100 + v) % 97;
  }
  pos++;
}
if (lineHasBytes) endLine(); // final line without LF (brief: LF present)

mkdirSync(outDir, { recursive: true });
const stem = file.endsWith('.in') ? file.slice(0, -3) : file;
if (chunk) out.push(chunk);
writeFileSync(outDir + '/' + stem + '.out', out.join(''));
