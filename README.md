[![make.fun · u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/kampungamanah/reverse-lines-b38/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/kampungamanah/reverse-lines-b38/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)

# Reverse the lines of a file

A Node 22 program (`main.ts`, plain JavaScript) that reads a text file and
writes the same text with its lines in reverse order, byte for byte. It is
an entry for the make.fun bounty "First to pass: reverse the lines of a
file", where the earliest entry to pass every hidden test takes the prize,
so correctness to the letter matters more than anything else here.

## How it runs

The grader starts the program with no argument. The single input file
`<id>.in` sits in the input directory and the answer is written to
`<id>.out` in the output directory; those directories arrive as
`MAKEFUN_INPUT_DIR` and `MAKEFUN_OUTPUT_DIR`, falling back to `/input` and
`/output`. Given a path as its first argument instead (the brief's own
interface) and no grader input, it reads that file and writes the answer
to standard output.

## Semantics

- Only the byte `0x0A` (LF) ends a line. A carriage return belongs to its
  line — before a newline, in the middle, or alone — and so do the
  vertical tab, form feed, U+0085, U+2028 and U+2029. The newline the
  program adds is LF alone, even in a CRLF file: `a CR LF b` becomes
  `b LF a CR LF`.
- A trailing LF ends the last line; no extra empty line follows it. A
  last line with no LF is still a line and gains one in the output, so
  `a LF b` and `a LF b LF` both give `b LF a LF`.
- An empty input produces an empty output, and the output file is still
  written. A file of one LF is one empty line and gives one LF;
  `a LF LF` (lines "a" and "") gives `LF a LF`.
- Every line keeps exactly its bytes: leading and trailing spaces and
  tabs, blank-only lines, control characters including NUL, combining
  marks, characters outside the basic plane, and U+FEFF even as the
  file's first character.

## Why raw bytes

The program never decodes the file to text. It scans the raw Buffer for
`0x0A` bytes, records where each line starts, allocates the answer at its
final size (the input size, plus one byte when the last line had no LF),
and copies the lines back to front into it, writing one LF after each.
Working on bytes removes whole classes of failure at once: no decoder
can drop a byte-order mark, no line reader can strip a CR before an LF,
and no multi-byte character can be cut in two, because `0x0A` never
occurs inside a multi-byte UTF-8 sequence. The single preallocated output
and the linear scan also keep the largest allowed files (1,000,000 lines,
10,000,000 bytes) comfortably inside their time limits, and
`writeFileSync` guarantees the answer is on disk before the program ends.

## Verification

- All 16 public examples pass byte-exact, both run directly per case and
  through the kit's `grade-local` (process driver): 16/16, score 100,
  including the 10,000,000-byte / 1,000,000-line largest case (~0.4 s
  locally) and the 999,996-empty-lines case (~0.25 s).
- Fuzzed against an independent reference implementation (slice lines by
  searching for LF, reverse the list, join with LF) over 60,000 seeded
  random cases plus explicit edge cases — empty file, newline-only files,
  empty last line, no final newline, CRLF and lone CR, BOM at the start
  and mid-line, NUL and other control characters, U+2028/U+2029/U+0085,
  combining marks, astral characters, blank-only lines, and lines of
  2,000 entries — with 0 mismatches.

## Licence

MIT — see `LICENSE`.
