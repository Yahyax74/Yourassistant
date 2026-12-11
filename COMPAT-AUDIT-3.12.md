# Compat lane — audit 3.12 report (YourLog v3.11.7)

Scope: only `audit-3.12/compat/` was touched. `~/workspace/yourlog/Yourassistant`,
`main`, `un/` and the other lanes were not modified. Nothing was pushed to GitHub.
Reproduce the runtime fixes from base any time with:
`python3 tools/fix-compat-3.12.py` (verified: regenerates `index.html` byte-for-byte).

## Risks found, classified

### P0 — fixed: a saved "Burns" case aborted the whole app at load
- **Before:** the early boot IIFE called `migBurns(c)` before `var BURN63`
  was assigned (`BURN63` is defined ~180k chars later in the same script).
  `Object.keys(undefined)` threw an uncaught `TypeError` inside the
  `cases.forEach`, so the entire 4.25 MB script stopped — the app never
  booted for any user holding a pre-merge "Burns" case. Reproduced in Node
  with the shipped load order (`SCRIPT ABORTED … AFTER reached? undefined`).
- **After:** the early IIFE only does the `RM` rename (needs nothing but
  `RM`) plus the pre-migration backup; `migBurns` runs only in the late
  boot IIFE, after every definition is assigned. Verified: boot repro with
  a "Burns" case now completes, `cc` becomes "Burn", `cq63_*` keys remap
  to `cq52_*`, `chk` remaps `cq63R0/R1 → cq52R13/R14` with identical RF
  labels, and the snapshot is preserved.

### P0 — fixed: the late load migration never ran at all
- **Before:** the late boot IIFE defined `mig(c)` referencing bare `RM`,
  but `RM` was declared only inside the earlier IIFE (`var RM={…}` scoped
  to it). Every call threw `ReferenceError`, swallowed by the surrounding
  `try/catch`, so `migrateCase` and `mergeIds` **never** ran at load for
  cases, trash, live draft or draft history — and `wardlog.premig` was
  never written (`any` was always false).
- **After:** `RM` is a top-level `var`; one global `migAll(c)` =
  `migBurns` + `RM` + `migrateCase` + `mergeIds`, each step in its own
  `try/catch`, is called by both boot IIFEs and by every other load path
  (below). The gate now fails if `migAll` is missing, if `RM` is
  IIFE-scoped again, or if the dead `mig()` returns.

### P1 — fixed: saved-case views showed a regenerated summary, not the snapshot
- **Before:** `caseView` rendered `esc(sumText(c))`, and the logbook note
  (`csNote`) and CSV export (`csvRowsFor`) used `sumText(c)` — so opening
  a saved case regenerated its summary from *current* content. Any
  renamed diagnosis, merged item, split plan choice or reworded phrase
  silently changed what the user saw versus what was saved. Copy/print/
  handover already used `noteText` (snapshot) — the views were inconsistent.
- **After:** all three use `noteText(c)` (snapshot when present, regenerate
  only when there is none). A case saved before snapshots shows an honest
  banner: "Saved before note snapshots -- this summary was regenerated
  from current content and may differ from the original note."

### P1 — fixed: restore / import / handover migrated only partially
- **Before:** those paths called `migrateCase` + `mergeIds` only — no `RM`
  rename, no `Burns` merge. A restored case with an old complaint name
  displayed degraded in-session, and editing + re-saving it before the
  next reload would snapshot the degraded text, permanently overwriting
  the good snapshot.
- **After:** restore, import, handover, all six draft-resume paths,
  `startEdit` and `loadCaseQuiet` call `migAll`. Render paths
  (`cpPlanHTML`, `planHTML`) deliberately keep `plAlias(draft)`: the plan
  lane's harnesses extract those functions without `migAll`, and a draft
  reaching render has already been migrated on load/resume/edit.

### P2 — fixed: `migrateCase` deleted unknown legacy keys
- **Before:** a legacy flat-list key (`<guide-p>X<n>`) whose text had no
  `LEGX` entry was deleted without being placed anywhere — silent loss
  (only reachable once the P0 load fix revived `migrateCase`, which is why
  it matters now).
- **After:** an unknown legacy position is kept exactly as saved
  (`if(!t)return` before deleting). Verified: `cpX99` survives, while
  `cpX0 → cpXI0` (Diaphoretic) and `cpX3 → cpXA1` (New murmur) convert.

### P2 — fixed: pre-migration backup covered only cases, and never fired
- **Before:** `wardlog.premig` was written only for `cases`, only if a
  migration happened, and (per P0) never happened at all. Trash, live
  draft and draft history were migrated with no backup.
- **After:** the early IIFE captures all four stores before any mutation
  and writes `wardlog.premig = {v:1, cases, trash, draft, draftHist}`
  once, never overwritten. Verified in the boot repro (pre-image still
  shows `cc: "Burns"`).

### P2 — fixed: three `PLALIAS` entries under stale keys never fired
- **Before:** `claudication`, `varicose_veins`, `stridor_hoarseness`
  (retired internal keys) held live label mappings that `plAlias` could
  never reach (`PLALIAS[c.cc]` looks up live complaint names).
- **After:** re-keyed under the live names, with the intended final values:
  "Leg pain on walking or cold leg": "Stop smoking, walk daily" →
  "Stop smoking"; "Varicose veins": "Avoid long standing, elevate" →
  "Prolonged standing" (the live label; the intermediate "Avoid long
  standing" already maps there); "Noisy breathing or hoarse voice":
  "Remove bone or refer" → "Remove the bone". Compound entries propagate
  to split sides via the existing `CCSPLIT` copy. Saved text was never
  lost (it stayed verbatim); now it maps forward as intended.

### Checked, no change needed
- **Sex filtering (3.11.4/3.11.5):** a sex-mismatched pick stays visible
  with "kept until you remove it" warning; a diagnosis chosen under an
  older combined name stays exactly as saved with its own warning; blank
  sex hides nothing. `dxLine`/`caseView` show `c.dx` verbatim. Test
  57/57. Fixture 11 covers a deprecated (`dep`+`hid`) diagnosis kept
  verbatim with its snapshot.
- **`dep` items:** `cpChips` keeps an item if selected
  (`draft.qa[cpq(x.id)] || !(dep||hid)`), so deprecated items still show
  for old cases.
- **`BURN63` coverage:** 69/69 Burns qa keys mapped, all six RF positions
  remap to identical labels (verified by the gate).
- **`MERGED`:** all 9 targets resolve; no old key is still live.
- **`PL_SYN_CANON`:** 7 current labels canonicalise on load
  (CBC→FBC, ECG→12-lead ECG, CXR→Chest X-ray, TFTs→TFT, …) — the designed
  synonym merge; values are current labels or canonical forms of current
  labels, except "U&E", documented in the gate as the canonical short
  form of the retired "Urea and electrolytes" label (saved text is kept
  verbatim as "U&E").
- **Or-split:** compound sources retained in `CPX`, sides share structure
  by reference, old compound cases open with snapshots intact
  (1295 checks pass). The gate now also covers the 73 sides.
- **HoRisk save check (incidental, NOT fixed — out of lane scope):**
  `saveCase` tests `hoRisk(d).length` / `.join()`, but `hoRisk` returns
  `{block, warn}`, so the "Check before saving" PII confirm never fires.
  Flagging for the owning lane; no change made here.

## Gate gaps found and closed
- The old gate extracted only the literal `CPX` (174 entries) and missed
  all 73 runtime-built split sides; it also used only the `main` baseline
  (122 complaints), so deleting a v3-added complaint passed silently.
  The gate now builds sides from `CCSPLIT`, checks both baselines
  (`compat-baseline.json` + new `compat-baseline-3.11.7.json`, 247
  complaints, 22,474 items, 65 guide keys), and validates every
  migration/alias target (`RM`, `MERGED`, `BURN63`/`BURN63RF`, `PLALIAS`,
  `PL_SYN_CANON`, `CCSPLIT`, `CCDISP`) plus the load-path and snapshot
  structural guards. A typo in the first version of these checks
  (`d.PALIAS` for `d.PLALIAS`) silently skipped the `PLALIAS` checks;
  fixed and covered by negative tests.
- Negative tests (on throwaway copies): gate fails on base code (12
  problems), on a reintroduced IIFE-scoped `RM`, on an RF label change
  (both baselines), and on a newly added inert `PLALIAS` key. Fixtures
  test fails cleanly on base code (missing `migAll`).

## Files changed (compat copy only)
- `index.html` — `migAll` + both boot IIFEs + restore/import/handover/
  resume/edit paths + `migrateCase` preservation + `caseView`/`csNote`/
  `csvRowsFor` snapshot + 3 re-keyed `PLALIAS` entries.
- `tools/fix-compat-3.12.py` — the above as assertion-checked replacements.
- `test/compat-gate.js` — two baselines, side building, migration/alias
  validity, structural guards, inert-`PLALIAS` baselining.
- `test/compat-baseline-3.11.7.json` — new (generated by the gate).
- `test/compat-fixtures.js` + `test/compat-fixtures.json` — 6 → 12
  fixtures with pre/post migration expectations and load-path guards.
- `docs/compatibility.md` — updated rules (`migAll`, premig object,
  snapshot display, `PLALIAS` key rule, two baselines).

## Test results (Node; this VM has no Chrome, so browser tests could not run)
- `compat-gate.js`: OK — 247 complaints (73 sides), 22,474 items, 65 guide
  keys; info: 551 inert `PLALIAS` keys.
- `compat-fixtures.js`: OK — 12 fixtures, 129 checks (old cases open 12/12).
- `split-or-complaints.js`: 1295 checks, 0 failures. `sexfilter-3.11.4.js`:
  57/57. `plan-choice-3.11.2.js`: 1953/1953. `plan-dedupe-3.11.6.js`:
  113/113. `planlink-ui.js`: 199/199. `case-render-3.11.3.js`: 46/46.
  `planlink.js`, `round2/3/4-smoke`, `rx-mixed-3.11.5`, i18n/quick-entry
  DOM suites: pass (see final report for the full list).
- Pre-existing failures, identical on base and compat (not regressions):
  `colors-settings.js`, `redesign.js`, `redesign-fixes.js`,
  `update-settings.js`, and `quick-entry.js` (same single "search fast"
  failure on both).
- A first version of the render-path change broke `plan-choice`,
  `plan-dedupe` and `planlink-ui` (their harnesses extract `cpPlanHTML`/
  `planHTML` without `migAll`); fixed by keeping `plAlias(draft)` in
  those two render functions — all three pass again.
- Browser tests (`backup`, `drafts`, `damaged`, `csv`, etc.) need
  Chrome at `/usr/bin/google-chrome`, absent from this VM; not run here.
  The parent should run them where Chrome exists before merge.

## Unified diff
`~/workspace/yourassistant-review/audit-3.12/compat.patch`
(`diff -ru base compat`, from `~/workspace/yourassistant-review/audit-3.12/`).
