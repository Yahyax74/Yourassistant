# Saved-case compatibility rules (v3)

Live users hold cases in browser storage (`wardlog.v1`, drafts, trash).
Content changes must never silently change or lose a saved case.

## How a case references content

- Complaint: literal name (`cc`) — renames need an `RM` entry.
- History/exam selections: `qa` keys `<P>_<item id>` — ids are stable.
- Red flags: `chk` keys `<P>R<position>` — **positional**, order matters.
- Plan/diagnosis/notes: literal text snapshots.
- Summary: the saved snapshot (`snap`, with `cv` content version) is what
  the user sees. `caseView`, the logbook note, CSV export, copy and print
  all read through `noteText(c)`, which returns `snap` for a saved case and
  regenerates only when there is no snapshot. A case saved before snapshots
  shows an honest banner in the case view: the summary was regenerated
  from current content and may differ from the original note.

## Rules

1. Never delete, rename or reuse a complaint name, prefix `P`, item id
   or dx id. A wrong item gets `"dep":1` (hidden for new entry, still
   resolvable and shown if already selected) plus a replacement item
   with a new id.
2. Red flags are append-only at the tail until stable RF ids + migration
   exist. `RFM` is not stored in cases and may be corrected freely, but
   must stay the same length as `RF` with filled `ch`.
3. Plan text changes are new plan items; add a `PLALIAS` entry so old
   saved plan text maps forward on edit. `PLALIAS` keys must be live
   complaint names (compound names included; split sides inherit the
   compound's entries) — a key under a retired internal name never fires.
   Never rewrite saved history.
4. One migration entry point: `migAll(c)` = `migBurns` + `RM` + `migrateCase`
   + `mergeIds`, each step guarded so one failing step cannot skip the
   others. Every path that loads a case calls it: boot (cases, trash,
   live draft, draft history), restore, import, handover, draft resume,
   edit and quiet-load, and plan render. `migrateCase` converts legacy
   flat-list keys (`<guide-p>X<n>`) only when the legacy text is known;
   an unknown legacy position is kept exactly as saved, never deleted.
   Order matters: the early boot IIFE only renames via `RM` (it runs
   before `BURN63`/`LEGX` are assigned); the full migration runs in the
   late boot IIFE, after every definition is assigned. Calling the full
   migration early aborted the whole script for any saved "Burns" case
   (audit 3.12, fixed).
5. Migrations run on load over cases, trash, the live draft and draft
   history, after a one-time pre-migration backup (`wardlog.premig`,
   `{v:1, cases, trash, draft, draftHist}` — the state before any
   migration, all four stores, written once and never overwritten).
6. Keep the `wardlog.v1` storage key forever.

## Gate

`node test/compat-gate.js` compares current identifiers and RF order
against two baselines — `test/compat-baseline.json` (content as shipped
on `main`) and `test/compat-baseline-3.11.7.json` (the full v3.11.7
snapshot, including the 73 split sides built at runtime from `CCSPLIT`,
247 complaints) — and checks referential integrity plus that every
migration/alias still resolves (`RM`, `MERGED`, `BURN63`/`BURN63RF`,
`PLALIAS`, `PL_SYN_CANON`, `CCSPLIT`, `CCDISP`), that the shipped load
path really migrates (global `migAll`, no IIFE-scoped `RM`), and that
saved-case views use the snapshot. `node test/compat-fixtures.js`
checks 12 old-case fixtures still resolve and migrate exactly as
expected, with snapshots, diagnoses and sex untouched. Both must pass
before any merge to `main`. Declared removals with a migration go in
`test/compat-allow.json`. Inert `PLALIAS` keys (retired labels/ids) are
baselined; a NEW inert key fails the gate.
