# Saved-case compatibility rules (v3)

Live users hold cases in browser storage (`wardlog.v1`, drafts, trash).
Content changes must never silently change or lose a saved case.

## How a case references content

- Complaint: literal name (`cc`) — renames need an `RM` entry.
- History/exam selections: `qa` keys `<P>_<item id>` — ids are stable.
- Red flags: `chk` keys `<P>R<position>` — **positional**, order matters.
- Plan/diagnosis/notes: literal text snapshots.
- Summary: regenerated from current definitions, unless `snap` exists
  (v3 saves a snapshot + `cv` content version at save time; saved cases
  display the snapshot, drafts regenerate).

## Rules

1. Never delete, rename or reuse a complaint name, prefix `P`, item id
   or dx id. A wrong item gets `"dep":1` (hidden for new entry, still
   resolvable and shown if already selected) plus a replacement item
   with a new id.
2. Red flags are append-only at the tail until stable RF ids + migration
   exist. `RFM` is not stored in cases and may be corrected freely, but
   must stay the same length as `RF` with filled `ch`.
3. Plan text changes are new plan items; add a `PLALIAS` entry so old
   saved plan text maps forward on edit. Never rewrite saved history.
4. Migrations (`RM`, `MERGED`, `plAlias`) run on load over cases,
   trash, the live draft and draft history, after a one-time
   pre-migration backup (`wardlog.premig`).
5. Keep the `wardlog.v1` storage key forever.

## Gate

`node test/compat-gate.js` compares current identifiers and RF order
against `test/compat-baseline.json` (content as shipped on `main`) and
checks referential integrity. `node test/compat-fixtures.js` checks
old-case fixtures still resolve. Both must pass before any merge to
`main`. Declared removals with a migration go in
`test/compat-allow.json`.
