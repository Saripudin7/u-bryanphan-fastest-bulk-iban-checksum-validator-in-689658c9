# Fastest Bulk IBAN Checksum Validator in Node

[![make.fun competition](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/Saripudin7/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/Saripudin7/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Node.js 22 entry for the [make.fun](https://make.fun/) competition
"Fastest Bulk IBAN Checksum Validator in Node". It reads one candidate
IBAN per line from the single file in `/input` and writes
`<CC> VALID` or `<CC> INVALID` (or `XX INVALID` when the first two
non-space characters are not both ASCII letters) per line to
`/output/<id>.out`, empty lines included.

`main.ts` (plain JavaScript, standard library only) makes one pass over
the raw bytes: spaces are skipped, `a-z` is upper-cased, the pattern
`^[A-Z]{2}\d{2}[A-Z0-9]+$` and length 15..34 are checked position by
position, and the ISO 13616 mod-97 is accumulated for the rearranged
string without building it — the tail's remainder is folded together
with the first four characters at end of line. Output is accumulated
in chunks and written once.

Run it with:

```sh
node main.ts
```
