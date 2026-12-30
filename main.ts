// Reverse the lines of a text file, byte for byte.
//
// Semantics (from the bounty rules):
//   - Only the byte 0x0A (LF) ends a line. A carriage return, vertical
//     tab, form feed, U+0085, U+2028, U+2029 and every other character
//     are ordinary line content and are preserved exactly where they are.
//   - A trailing LF ends the last line; it does not create an extra
//     empty line after it. A last line with no LF is still a line and
//     gains an LF in the output.
//   - An empty input produces an empty output (the file is still written).
//   - Every line keeps exactly its bytes: spaces, tabs, control
//     characters including NUL, combining marks and U+FEFF (even as the
//     very first character) all pass through untouched.
//
// Working on the raw Buffer instead of decoded text is what makes this
// exact: no decoder can drop a byte-order mark, no line reader can strip
// a CR before an LF, and no multi-byte character can be split, because
// 0x0A never occurs inside a multi-byte UTF-8 sequence.
//
// The grader starts this program with no argument: it reads the single
// file in the input directory (<id>.in) and writes <id>.out in the
// output directory. Those directories arrive as MAKEFUN_INPUT_DIR and
// MAKEFUN_OUTPUT_DIR, falling back to /input and /output. When a path is
// given as the first argument instead (the brief's own interface) and no
// grader input is present, that file is read and the answer goes to
// standard output.

const fs = require("node:fs");
const path = require("node:path");

const LF = 0x0a;

// Return the input bytes with their lines in reverse order.
function reverseLines(data) {
  if (data.length === 0) {
    return Buffer.alloc(0);
  }

  // Record where each line starts. A line starts at offset 0 and just
  // after every LF, except that an LF at the very end of the file ends
  // the last line rather than starting a new empty one.
  const starts = [0];
  let scan = 0;
  for (;;) {
    const lfAt = data.indexOf(LF, scan);
    if (lfAt === -1 || lfAt + 1 >= data.length) {
      break;
    }
    starts.push(lfAt + 1);
    scan = lfAt + 1;
  }

  // The answer is the same size as the input, plus one LF when the
  // input's last line had none: every line is written followed by LF.
  const endsWithLf = data[data.length - 1] === LF;
  const out = Buffer.alloc(data.length + (endsWithLf ? 0 : 1));

  // Copy the lines back to front into the preallocated answer. Each
  // line's bytes are copied without its terminating LF, then one LF is
  // written after it, so the output ends with exactly one final LF.
  let pos = 0;
  for (let k = starts.length - 1; k >= 0; k--) {
    const start = starts[k];
    // This line runs until the next line's start minus its LF, or to
    // the end of the file (minus a trailing LF) for the last line.
    let end;
    if (k + 1 < starts.length) {
      end = starts[k + 1] - 1;
    } else {
      end = endsWithLf ? data.length - 1 : data.length;
    }
    if (end > start) {
      data.copy(out, pos, start, end);
      pos += end - start;
    }
    out[pos] = LF;
    pos += 1;
  }
  return out;
}

function main() {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

  // Grader mode: exactly one <id>.in sits in the input directory.
  let inputName = null;
  try {
    const names = fs.readdirSync(inputDir).filter((n) => n.endsWith(".in"));
    if (names.length > 0) {
      names.sort();
      inputName = names[0];
    }
  } catch (err) {
    // No input directory: fall through to the argument interface.
    inputName = null;
  }

  if (inputName !== null) {
    const data = fs.readFileSync(path.join(inputDir, inputName));
    const answer = reverseLines(data);
    fs.mkdirSync(outputDir, { recursive: true });
    const outputName = inputName.slice(0, -".in".length) + ".out";
    // writeFileSync finishes before the program ends, so the answer is
    // on disk even for the largest file; no process.exit() is called.
    fs.writeFileSync(path.join(outputDir, outputName), answer);
    return;
  }

  // Brief mode: path as first argument, answer to standard output.
  const argPath = process.argv[2];
  if (argPath) {
    const data = fs.readFileSync(argPath);
    process.stdout.write(reverseLines(data));
    return;
  }

  // Nothing to read: still leave an empty answer rather than crash,
  // matching the empty-input rule as closely as possible.
  try {
    fs.mkdirSync(outputDir, { recursive: true });
    fs.writeFileSync(path.join(outputDir, "answer.out"), Buffer.alloc(0));
  } catch (err) {
    // Nowhere to write; exit quietly with success.
  }
}

// Run only when started directly (node main.ts, as the grader does);
// requiring the file just exposes reverseLines for testing.
if (require.main === module) {
  main();
}

module.exports = { reverseLines };
