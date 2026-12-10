# Linking concept: complaints, diagnoses and plan (YourLog / سجلك)

Audience: a future AI model or developer working on this app with no prior
context. This file explains the three links that hold the clinical content
together, how the Smart plan lists were built, the rules that keep saved
cases safe, and exactly what to do when adding a complaint, a diagnosis or
a plan item. It is practical, not aspirational: every count below was
checked against the code and data at version 3.11.2 (branch `v3`).

The app is bilingual. Structural UI text switches between English and
Arabic («سجلك» is the Arabic app name); medical content — complaint names,
questions, diagnosis names, plan labels — stays in English. Arabic terms
are given below where the user actually sees them.

## File map

| File | Role |
|---|---|
| `index.html` | The app. Complaint structures `CPX`, generic `PLAN`, `GUIDE`, `GROUPS`, `CCSPLIT`, `PLALIAS`, all rendering (`cpRank`, `cpDdxRender`, `cpPlanHTML`, `planHTML`, `plInfo`/`plMode`/`plDxPlan`), saving, summary. |
| `cpx2.js` | Later complaint structures (`window.CPX2`, prefixes `cq122`–`cq173`, merged into `CPX` at boot) plus Read-link data (`DXM2`, `UNT2`). |
| `planlink.js` | **Generated** Smart-plan data: `window.PLANLINK={v:1,legacy,cc,ccSide,choice,dx}`. Never edit by hand. |
| `tools/planlink-spec.json` | Editable specification (v2): 29 families, **authored** per-complaint `core` (+ `sides` where split sides differ), `choice` exact parts for compound core labels, `dxAdd`/`dxHide` diagnosis overrides, documented silent-position exceptions, documented safety exceptions. |
| `tools/planlink-build.js` | Pure-node builder: spec + complaint structures → `planlink.js`. `--check` validates without writing. |
| `test/planlink.js` | Data gate for `planlink.js` against the live structures. |
| `test/planlink-ui.js` | Behaviour gate for Smart/Old/More/Other, using the real plan functions extracted from `index.html`. |
| `r3rx.js` | Rx safety warnings / no-card justifications (`RXWARN`, `RXJUST`), keyed `<P>_<dx id>`. |
| `planchoice.js` | Exact-choice parser + Other free-text helpers (§5.1); loaded before the main script, stubbed in `index.html` if it fails to load. |
| `qin.js` | Smart entry («الإدخال الذكي»): free text → suggested findings/plan items. |
| `i18n.js` | Structural-text translation dictionary (e.g. `Smart`→«ذكي», `Old`→«قديم», `For`→«لـ»). |
| `docs/compatibility.md` | Saved-case compatibility rules. Read it before touching content. |
| `docs/split-or-complaints.md` | How "X or Y" complaints were split into separate selectable sides. |
| `un/` | UptoNow library dataset. **Source only — never edit it.** |

## 1. The concept: three links

YourLog is a case-logging app for internal medicine (adults). The user
picks a presenting complaint, taps history/exam findings, reviews suggested
diagnoses, picks up to three, and ticks plan/order items. Three links make
that flow work:

```
complaint ──(structure CPX[P]: H/E items, RF, DX, PL)──┐
   │                                                    │
   ├─ link A: diagnoses (DX) scored against answers     │
   ├─ link B: complaint → core plan items (PLANLINK.cc) │
   └─ link C: chosen diagnosis → extra plan items       │
              (PL[].dx, plus PLANLINK.dx overrides) ────┘
```

### Keys (memorise these; everything else follows)

| Thing | Stable key | Why |
|---|---|---|
| Complaint structure | `P` (e.g. `cp2`, `cq141`) | 173 unique structures serve 210 selectable CPX complaints; "or" sides share one `P` (§1.2). Frozen by the compat gate. Already the key in `qa` (`<P>_<item id>`), `DXM2`, `RXWARN`/`RXJUST`. |
| GUIDE-only complaint | `GUIDE[cc].p` (`rt`, `fg`, `fh`, `dt`, `as`) | The 5 trauma complaints with no `CPX` structure; the prefix is part of saved `chk`/`qa` keys, so it is stable. |
| Diagnosis position | `<P>_<dx id>` (e.g. `cq1_dx_pneu`, Pneumonia in Shortness of breath) | There is **no** diagnosis id that is stable across complaints: bare ids repeat with different meanings, and names repeat too. 3,335 positions = 3,335 unique `<P>_<dx id>` keys. |
| Plan item | its literal `label` inside one structure `P` | Saving is by label text (§2). `PL.id` exists on only ~53% of rows, so it cannot be the link key. |

### 1.1 Link A — diagnoses ↔ complaint and answers (the DDx)

Each complaint structure carries its own differential:
`CPX[cc].DX = [{id, name, critical, commonness, for:[{id,w}], against:[{id,w}], …}]`
(optional `gate`, `hid`/`dep`, `once`, `exclusion`). `for`/`against`
reference history/exam item ids **inside the same structure**; `w` is the
evidence weight. `commonness` is `very common` (28) / `common` (913) / `less common` (1,507) / `uncommon` (90) / `rare` (797);
`critical:true` marks a can't-miss diagnosis (1,726 of 3,335 positions).

Scoring (`cpScoreAll` → `cpRank` in `index.html`): present `for` findings
add weighted evidence (cluster-discounted so correlated findings do not
double-count), present `against` findings subtract more, absent strong
`for` findings subtract a little, red flags contribute via `RFM`, and a
commonness prior (`CP_PRIOR`) is added. The Review step
(`cpDdxRender`) then shows, in this fixed order:

1. **Hmm?** («همم؟») — `cpNextQ`: the single unanswered finding with the
   highest information gain among the leading diagnoses, with
   Yes/No/Skip/Undo. Skip records nothing.
2. **Most likely** — top 3 by rank (with Supports/Against explanation).
   A critical diagnosis inside the top 3 is marked there, never repeated.
3. **Do not miss** (DO NOT MISS) — every other critical diagnosis with a
   positive score, shown in full, never folded behind a count.
4. **Or pick your own (up to three)** — chips for every `DX` in the
   structure, plus free-text slots.

The user's pick is saved as **names, not ids**: `draft.ddx` is a
3-slot array of strings (`["","",""]` in `blank()`), written by
`cpDdxPick(name)` or typed by hand. Anything that needs "the chosen
diagnosis" at render time must resolve name → position by exact match
inside the current complaint (`CP2.DX.filter(q=>q.name===name)[0]`, as
`plDxAdds` and the Read buttons do). A typed name that matches nothing
simply produces no additions — safe, and intended. `draft.dx`
(impression) and `draft.fdx` (final diagnosis) are separate free-text
fields and are **not** linked to the plan.

Read/Rx/calculator buttons hang off the same position key: Read via
`CPX[cc].LIB` and `DXM2["<P>_<dx id>"]` (GPology + UptoNow topic ids),
Rx via `RXD`/`RXWARN`["<P>_<dx id>"], calculators via
`CPX[cc].CALC`. Since 3.11.5 the Rx button appears only when it opens real
prescription content (a curated card or Rxology content), including a
genuinely related card — synonym, subtype, parent or close clinical
picture, e.g. Acute Gastritis for Erosions/gastritis — approved in
`RXREL` (`r3rx.js`) after clinical review. The button itself stays plain
"Rx"; inside the sheet a Related banner names the original card and warns
it is not an exact match. A related card whose treatment differs
materially is rejected in `RXREL.hide` (gallstone card for an
appendicitis/cholangitis picture, intestinal-tapeworm card for
neurocysticercosis, pregnancy spiramycin for cerebral toxoplasmosis,
topical drops alone for gonococcal conjunctivitis, typhoid card where
malaria/TB is the other limb, chronic-gastritis card for functional
dyspepsia, memory-improvement card for dementia, IBS card for
reflux/ulcer pain, diabetic-foot card for a generic infected ulcer):
no button opens it, its safety warning stays as text. A no-card
justification (`RXJUST`, kept as audit data) never creates a button, and a
real safety warning with no card stays visible as plain warning text.
Counts at 3.11.5 (age/sex unknown): 304 of 3,352 positions open Rx
(88 of them Related-labelled inside), 33 warning-only, 3,015 nothing;
unique names 268 / 30 / 2,371 of 2,669.
Read and Calculator likewise appear only with real content. Doses are
never invented (§4, §8).

### 1.2 Link B — complaint → plan (the core)

Choosing a complaint immediately shows its **core**: the very common
plan/order items for that complaint, before any diagnosis is chosen.
Example: Shortness of breath (`cq1`) core is `ABCDE, sit up, monitor`,
`Oxygen to target SpO2`, `ECG and SpO2 now`, `Chest X-ray`,
`Admit / refer by cause`, `Blood gas` — and deliberately **not**
`Antibiotics by CURB-65`, because breathlessness alone is not pneumonia,
and not `FBC, U&E, glucose, echo`, because that bundled label would
teach echo for every breathless patient (it stays behind More).

Data: `PLANLINK.cc[P] = {f:"family", core:[label, …]}` in generated
`planlink.js`; authored in `tools/planlink-spec.json` (§3). Current
state: 178 cores (173 structures + 5 GUIDE-only), 921 core labels,
core size min/median/max = 3/5/10. Cores are **authored**, not scored:
the first, algorithmic version (median 11) was a do-not-miss bundle and
was replaced after adversarial review (§3.2, §8).

**Side cores (`ccSide`).** `PLANLINK.ccSide = {<complaint name>:
{core:[label, …]}}` currently carries **40 side cores** (174 labels) for
split "or" sides whose very common items genuinely differ (e.g. Cold leg
vs Leg pain on walking, Spreading skin redness vs Skin abscess, TIA vs
Stroke). When an entry exists for the exact selectable complaint name
the user chose, `plInfo()` prefers it over `cc[P]`; `ccSide` may exist
without a `cc[P]` entry and still works; `legacy` (Smart/Old buttons)
is still decided by `P`, and the More fold is remembered per side.
Sides that need the same items share the `cc[P]` core — do not author a
side core that merely trims shared items (Assault/Abuse both need
injury care, documentation, STI/pregnancy follow-up and safety
planning, so they share one core).

**Declared core order is display order (within group).** In Smart mode
rows render grouped under Now/Tests/Treat/Disposition as before, but
inside each group core rows follow the order they are declared in the
core array, then diagnosis additions in priority order (§1.3), then
anything else (pinned picks, expanded More) by curated `p`. Parent
headings stay attached to their children. Old mode is unchanged (`p`
order). The same within-section core order applies to the GUIDE-only
generic `PLAN`. (Before this, core order was decorative: display sorted
by group then `p` alone — adversarial review, §8.)

**Conditional (`w`) core rows.** 23 core rows in 21 complaints carry a
`w` condition. Measured behaviour: before any answers, *all* of them are
visible (condition unknown ≠ not applicable); a row folds under
"N not applicable now" only once the answers make its condition
definitely false, and the fold can be opened / the row picked anyway
(`pforce`). So the opening screen really is the core, but it is not a
promise that every core item stays visible or applies — the in-app hint,
tour and what's-new say exactly that ("starts with a short list… items
that stop fitting your answers fold away"), not "the usual orders appear
first".

Complaint arithmetic (verify before quoting): 215 selectable complaints
= 210 in `CPX` over **173 unique `P` structures** + 5 GUIDE-only trauma
complaints (`RTA`, `FTG (fall to ground)`, `Fall from height`,
`Direct trauma (DT)`, `Alleged assault`). The 37-structure difference is
the "or" split: 36 compound parents in `CCSPLIT` became 74 selectable
sides that share the parent's structure **by reference** (same `P`, same
H/E/RF/DX/PL arrays; only the summary phrase differs — see
`docs/split-or-complaints.md`). So one core keyed by `P` serves both
sides and the old compound name in saved cases, while summaries name
only the side actually chosen. Sole exception: `Shoulder pain` already
had its own structure; only `Neck pain` is derived from
`Neck or shoulder pain`. The 5 GUIDE-only complaints have no `PL`; their
core is authored from the generic `PLAN` list (34 items: Labs 13,
Imaging & bedside 6, Treatment 11, Disposition 4), and once mechanism
routing (`MECH`) sends the user to a CPX complaint, that complaint's
Smart plan takes over. `Other` (free-text complaint) has no key and no
Smart plan.

### 1.3 Link C — chosen diagnosis → extra plan items

Picking a diagnosis marks its items and adds the rest on top of the
core. Example: still in Shortness of breath, picking **Pneumonia**
badges the core rows pneumonia claims (`For Pneumonia`, «لـ Pneumonia»)
in place and reveals `Antibiotics by CURB-65` and the other pneumonia
rows with the same badge. Core rows are badged, never repeated: this
matters because a common diagnosis often has most of its plan already
inside the complaint core, and without the badge choosing it looked like
it added — and was linked to — nothing (356 of 3,335 positions have no
visible addition beyond core today, §8; for 333 of them a core row is
badged in place, and the remaining 23 are the documented silent
exceptions below. The badge makes the existing link visible; it does
not by itself make the core clinically right).

This link mostly **already existed** in the content: every plan row is
`{g, l, dx:[dx id, …], p?, n?, c?, w?, hid?, par?, pt?, lt?, gate?, id?}`
and `p.dx` lists the diagnoses (inside that complaint) the row fits.
5,152 of 5,247 `PL` rows (unique-`P` basis) have a non-empty `dx`
(7,829 references); 95 rows are complaint-generic (`dx:[]`). So
additions are **derived at runtime** by `plDxPlan(inf)` (`plDxAdds` is
its badge-map wrapper): for each of the up to 3 names in `draft.ddx`,
resolve the position; core rows whose `p.dx` contains that dx id (or
that an override `add` names) are badged in place, and non-core,
non-`proh` rows claiming it become candidate additions. Candidates are
prioritised — Now > Treat > Tests > Disposition, override `add` first
within a group, then rows linked to fewest diagnoses (specific beats
generic bundle), then curated `p` — and **at most 10 additions are shown**
across the chosen diagnoses, taken round-robin so one diagnosis cannot
starve the others. The rest stay behind **More (n)** (and are counted
in `n`); an addition the user has actually picked is never capped away
and keeps its badge. `hide` overrides suppress both an addition and a
core badge for that diagnosis.

`PLANLINK.dx` carries only the exceptions derivation cannot express,
keyed `<P>_<dx id>`:

- **Authored overrides** in the spec: `dxAdd` (73 positions, 103 labels)
  for positions no suitable `PL` row points at, and `dxHide`
  (23 positions, 24 labels) for wrong `PL[].dx` links. The builder adds
  generated `hide` on top (§3.3), so the generated `PLANLINK.dx` has
  165 entries. Runtime honours both `add` and `hide`.
- **23 documented silent exceptions** live in the spec (`dxExceptions`,
  each with a written reason): positions with **no visible addition and
  no core label tagged for the diagnosis**, so choosing them changes
  nothing on screen. Every one is a missing-`PL`-row problem (or a
  normal variant / out-of-scope paediatric presentation), listed one by
  one in the spec. Zero of them is critical — that is gated (§7).

Additions are purified before display, in the builder and re-measured
by the gate: generic template rows ("Assess severity and stability;
targeted tests for X" and siblings) are always hidden; sepsis-bundle
rows are hidden unless the diagnosis is sepsis-like (`isSepsisDx`:
a compound name with a non-infective alternative — `Cholecystitis /
biliary colic / cholangitis` — chronic biliary cholangitis (PSC/PBC),
TB/peritoneal-dialysis peritonitis, septic arthritis and parenthetical
mentions do **not** take the bundle, while true `Acute cholangitis`
and `Spontaneous bacterial peritonitis` keep their authored subset of
cultures/lactate/antibiotics); dose-list children are hidden (the
parent/category label remains); authored `dxHide` labels are hidden;
and visible additions are capped at 10. Current measured state:
template visible 0, bundle visible for a non-sepsis diagnosis 0,
dose-child visible 0, max additions 10 (distribution: 0 additions
356 positions, 1: 1,512, 2: 971, 3: 321, 4: 106, 5: 41, 6: 14, 7: 8,
8: 4, 9: 1, 10: 1). The builder and `test/planlink.js` fail if an
override label is missing/proh/hid/template/already in core, if a
silent position is critical or undocumented, or if an exception is
stale (position no longer silent).

## 2. Why a classification layer over the existing PL, not new items

Smart plan adds **no plan items and changes no labels**. It classifies
existing `PL`/`PLAN` rows into core / diagnosis-addition / behind-More.
This is forced by how saving works:

- **Picks are saved by label text.** `draft.plan` is an array of labels;
  `draft.pcs` maps label → group; `draft.pdone` ("already done"),
  `draft.pforce` (picked despite a `w` fold), `draft.alt` (alternative
  choices inside a note, keyed `label+"||"+gi`) and pending-result tasks
  (`draft.tasks[].t`, the R button) are all label-keyed. Renaming or
  replacing an item orphans every saved pick that used the old text.
- **Saved-case compatibility is mandatory** (`docs/compatibility.md`):
  live users hold cases in `localStorage` (`wardlog.v1`, drafts, trash).
  Never delete, rename or reuse a complaint name, prefix `P`, item id or
  dx id; a wrong item gets `"dep":1` plus a replacement with a new id.
  Red flags are **append-only at the tail** (`chk` keys are positional,
  `<P>R<i>`) until stable RF ids + migration exist. Plan text changes
  are new items plus a `PLALIAS` entry (§6.3). Keep `wardlog.v1` forever.
  A display-only layer needs no migration at all: old cases, drafts,
  summaries (`finalText` groups `draft.plan` regardless of display mode)
  and Smart entry keep working byte-for-byte.
- **`un/` is a source, never an edit target.** The UptoNow dataset is
  the owner's personal notes library; the app links *into* it via Read
  buttons. Do not modify, reformat or copy content out of it into plan
  lists (§3.4).
- **`main` is production; work happens on `v3`.** Do not merge `v3` into
  `main`, and do not touch `main`, without Nasser's explicit decision.
  The same applies to the frozen `legacy` list (§5): changing it needs a
  documented decision, not a regeneration.

Corollary: if the clinical content genuinely needs a new order item, add
it to `PL` first by the normal content rules (group `g`, label `l`,
`dx` links, note `n`, condition `c` as needed), **then** classify it in
the spec. Never invent a label inside `planlink.js` or the spec — the
builder fails loudly if a spec label does not exist verbatim in that
structure's `PL` (or generic `PLAN` for the GUIDE five).

## 3. How the lists were built

### 3.1 Clinical taxonomy → 29 families

First an inventory of the existing plan/DDx machinery, then a clinical
taxonomy of plan families: for each family, the very common orders at
three priorities (P0 urgent/essential, P1 common, P2 when indicated),
drugs by class only, no doses. The taxonomy defined 25 families
(F01–F25); the spec implements them as **29 families** — the 25 plus
four documented extensions for complaints the taxonomy families fit
poorly. The family name is documentation and a sanity check, not runtime
behaviour (`PLANLINK.cc[P].f` is stored but the UI does not branch on it).

| Spec family | Taxonomy | Spec family | Taxonomy |
|---|---|---|---|
| `resp-infection` | F01 | `skin-soft-tissue` | F17 |
| `obstructive-airways` | F02 | `eye-ent` | F18 |
| `acs-chest` | F03 | `gynae-pregnancy` | F19 |
| `life-threat-chest` | F04/F05 | `urology` | F20 |
| `heart-failure` | F05 | `mental-health` | F21 |
| `acute-abdomen` | F06 | `toxicology` | F22 |
| `gi-bleed` | F07 | `allergy` | F23 |
| `liver-pancreas-biliary` | F08 | `trauma` | F24 |
| `stroke-neuro` | F09 | `chronic-prevention` | F25 |
| `seizure-consciousness` | F10 | `undifferentiated` | extension |
| `fever-sepsis` | F11 | `gi-general` | extension |
| `kidney-electrolytes` | F12 | `neurology-general` | extension |
| `diabetes-emergency` | F13 | `cardiology-general` | extension |
| `endocrine-nonacute` | F14 | | |
| `haematology` | F15 | | |
| `rheum-msk` | F16 | | |

### 3.2 First version: algorithmic core — replaced, do not revive

The first Smart lists were built by scoring every `PL` row (generic and
many-diagnosis rows, early `p`, keyword matches rewarded; dangerous
therapy, CT and long single-diagnosis paragraphs penalised) and taking
a target-size core per complaint. An independent adversarial review
showed this selected a **do-not-miss bundle** — tests, referrals and
admission for rare-but-dangerous causes — not the very common items,
and the diagnosis layer inherited template rows, sepsis bundles and
dose lists. The scorer was therefore **deleted**, not tuned. Nothing in
the current builder scores or selects core items; if you find yourself
re-adding a scorer, re-read this paragraph and §8 first.

### 3.3 Current version: authored cores and purified additions

Every core is authored by hand in `tools/planlink-spec.json`, complaint
by complaint, against its family: what is very common for *this*
complaint, and nothing that belongs to one diagnosis?

```jsonc
"complaints": {
  "cq57": { "cc": "Eye injury", "family": "eye-ent",
            "core": ["Record acuity first", "Fluorescein stain",
                     "Chemical: irrigate immediately until pH normal",
                     "Eye shield, never a pad", …] },
  "cq129": { "cc": "Skin abscess", "family": "skin-soft-tissue",
             "core": [ … ],                       // fallback / shared
             "sides": { "Spreading skin redness": { "core": [ … ] },
                        "Skin abscess": { "core": [ … ] } } }
},
"guide": { "rt": { "cc": "RTA", "family": "trauma", "core": […] } },
"dxAdd":  { "cq2_dx_cholangitis_r2": ["Blood cultures, …", …] },
"dxHide": { "cq100_dx_syph": ["Admit severe STD illness"] },
"dxExceptions": [ { "key": "cq43_dx_scab", "reason": "…" } ]
```

Current spec: 173 complaint entries + 5 guide entries, 40 side cores,
`dxAdd` 73 positions, `dxHide` 23 positions, 23 silent exceptions.
The builder validates loudly and writes nothing on error: every core /
side / `dxAdd` / `dxHide` label must exist verbatim in that structure's
`PL` (generic `PLAN` for the GUIDE five); core size 3–12, no
duplicates, no `proh`/`hid`/template/dose-child in core, no `dxAdd`
label already in core; side names must be real selectable sides;
exceptions must name real positions with a reason. It then derives
each position's visible additions from `PL[].dx` + `dxAdd`, generating
`hide` for template rows, irrelevant sepsis-bundle rows
(`isSepsisDx`, §1.3), dose-list children, authored wrong links, and
excess beyond the cap of 10 (diagnosis-specific treatment/referral
ranked first, generic tests last). Regenerate with:

```
node tools/planlink-build.js          # writes planlink.js
node tools/planlink-build.js --check  # validate only
```

Two independent adversarial reviews shaped the current data. The first
(03) killed the scorer and the templates. The second (04, a re-check of
the repair) found the data much improved but the screen still leaking
what the data had hidden — a visible parent expanded to its children,
overriding `hide` — plus 59 silent positions (23 critical), poor
safety cores in a fresh 40-complaint sample, a compound-name sepsis
loophole, and small authored errors. All of those were then closed
(§8 gives the before/after numbers); the gates in §7 exist so they
cannot silently return.

### 3.4 Sources: guidelines and UptoNow

Families were built from published guidance, then matched to what the
existing `PL` rows already said. Guideline sources used (links as
recorded during the taxonomy work; some are reputable summaries rather
than full texts — re-verify against the current guideline before relying
on any single item):

- **Sepsis:** Surviving Sepsis Campaign 2021 —
  https://www.medicalvideos.com/algorithms/sepsis/ and
  https://hibbertmed.com/lectures/residency/internal-medicine/37-sepsis ;
  NICE NG51 sepsis (archived; successor CG253 per the NICE index) —
  https://www.ncbi.nlm.nih.gov/sites/books/n/nicecollect/
- **ACS:** ESC 2023 —
  https://reference.medscape.com/cc2/p10/guideline-essentials-european-society-cardiology-2024a1000i2t
  and https://www.sattimd.com/guidelines/esc-acs-2023.html
- **Asthma/COPD:** GINA 2024, GOLD 2024 —
  https://www.nursenest.ca/fnp-pulmonary and
  https://pharmacycert.com/articles/asthma-copd-guidelines-bcps/
- **VTE prophylaxis:** NICE NG89 — https://www.nice.org.uk/guidance/ng89
- **Stroke:** AHA/ASA 2019 update —
  https://www.heart.org/-/media/Stroke-Files/Ischemic-Stroke-Professional-Materials/AIS-Toolkit/Guidelines-for-Mangaging-Patients-with-AIS-2019-Update-to-2018-Guidelines.pdf
- **Upper GI bleed:** BSG AUGIB care bundle —
  https://www.bsg.org.uk/clinical-resource/bsge-acute-upper-gi-bleed-care-bundle
- **Hyperglycaemic crises:** ADA/EASD consensus 2024 —
  https://consultqd.clevelandclinic.org/hyperglycemic-crises-in-adults-the-2024-consensus-report
  and https://www.ccjm.org/content/ccjom/92/3/152.full.pdf
- **AKI:** KDIGO (stable basis KDIGO 2012; the link found was a public
  review draft) —
  https://kdigo.org/wp-content/uploads/2016/10/KDIGO-2027-AKI-AKD-Guideline-Public-Review-Draft-Summary-of-Recommendations-and-Practice-Points.pdf
- **Appendicitis:** WSES Jerusalem 2020 —
  https://link.springer.com/article/10.1186/s13017-020-00306-3/tables/3
- Remaining families follow named guidance cited per family in the
  taxonomy (NICE NG250/BTS pneumonia, ESC PE and heart failure /
  NICE NG106, NICE NG158 VTE, NG217 epilepsies, NG145 thyroid,
  NG12/BSH haematology, NG59 back pain, BSR giant-cell arteritis,
  NG141 cellulitis, NG126/NG88 gynae, NG109/NG111 UTI, NG53/NG222
  mental health, TOXBASE/NPIS toxicology, Resuscitation Council UK
  anaphylaxis, NG39 major trauma, NG232 head injury, NG136
  hypertension, ADA Standards of Care). Several were applied from
  principle without a verified link in that round; treat them as
  needing link-by-link confirmation before any clinical sign-off (§8).

**UptoNow (`un/`)** is the reading library behind the Read buttons
(`DXM2`/`UNT2` topic ids), not a source copied into plan lists. Its
role in linking is verification: a diagnosis's Read topic is where a
reviewer checks that the core/additions miss nothing very common and
include nothing rare. Never edit `un/`, and never paste its text into
`PL`, the spec or this file.

## 4. Priority and safety rules

These are enforced by the builder/test where mechanical, and by review
where clinical. Do not weaken them to make a list look complete.

1. **Core size 3–10 in practice** (builder/gate allow 3–12; median 5). "Very
   common for this complaint" is the bar; everything else is one tap
   away behind More. A core that needs to be bigger usually means the
   complaint structure's `PL` needs work, not a bigger core.
2. **No antibiotic in a general complaint core** — antibiotics belong to
   a likely bacterial source, i.e. usually a diagnosis addition.
   Exceptions: **18 complaints** listed with reasons in
   `spec.antibioticExceptions` (e.g. Dysuria/cystitis, Spreading skin
   redness where cellulitis is the complaint itself, Eye injury where
   the label is conditional on injury type). Mention-only labels ("cultures before
   antibiotics", "antibiotics only if…") are not treatment items and
   are allowed. `test/planlink.js` regex-checks every core label
   against this list.
3. **CT is conditional, never routine.** **4 complaints** have a
   documented `spec.ctExceptions` reason (`cq154` Blue lips CTPA if PE
   pattern, `cq161` Abdominal lump CT if tumour/AAA/obstruction,
   `cq23` Weakness and `cq92` Stroke urgent CT brain). Same gate
   enforcement; stale exceptions fail the gate. The taxonomy
   rule behind it: CT only with a strong, common indication, named by
   type and reason; ultrasound first where it is the usual first test.
4. **Antithrombotics likewise:** antiplatelet/anticoagulant items in a
   core need a `spec.dangerousExceptions` reason (**4 complaints**:
   `cq105` established peripheral arterial disease / acute limb
   ischaemia sides, `cq121` aspirin prophylaxis if pre-eclampsia risk,
   `cq130` symptom-triggered benzodiazepine in alcohol withdrawal,
   `cq92` DAPT for high-risk TIA/minor stroke on the TIA side only).
   Only these three categories are gate-enforced, so review still
   matters for the rest.
5. **No invented doses, ever.** This layer classifies existing labels;
   it creates no drug, dose, frequency or duration. New content follows
   the same rule: drug class + route where needed, details belong in a
   human-reviewed Rx card. (Some pre-existing `PL` labels contain dose
   text from earlier content rounds; classifying them neither endorses
   nor extends them — see §8.)
6. **`proh` ("Do not") rows are always visible.** They are never in a
   core and never diagnosis additions, but the Do-not band renders in
   Smart (collapsed or expanded) and Old alike, subject only to the
   pre-existing `gate`/`hid` filtering. Safety text must not hide
   behind More.
7. **Already-picked items are pinned.** Anything in `draft.plan` —
   core, addition, behind-More, free-text/custom, loose — stays
   visible in Smart. Unpicking a diagnosis removes its badge and hides
   its *unpicked* additions; it never deletes a pick. Switching
   Smart/Old, folding More, or changing complaint likewise never
   touches `plan`/`pcs`/`pdone`. Display is display.
8. Existing row machinery still applies on top of Smart visibility:
   `w` folds ("N not applicable now", `pforce` when picked anyway),
   `gate` age/sex hiding, `hid`, nitrate/shock
   warnings, the R pending-result button, and Smart entry suggestions
   (which search all of `PL`, not just the core; a pick made there is
   pinned by rule 7).

## 5. UI behaviour

Implemented in `index.html` (`plInfo`, `plMode`, `plModeBtns`,
`plTitle`, `plSetMode`, `plToggleMore`, `plMoreBtn`, `plParts`, `plDxAdds`,
`plSmartOn`, `plDxChanged`; rendering in `cpPlanHTML` for CPX
complaints and `planHTML` for GUIDE-only). `planlink.js` is loaded
before the main script, version-stamped (`planlink.js?v=<APPV>`), and
listed in `sw.js` `FILES`.

- **Smart is the default.** The Plan box title carries two small buttons
  `Smart | Old` («ذكي | قديم») for legacy complaints. Smart shows:
  core (side core from `ccSide` when present, §1.2; declared order
  within each group; `w` rows folding only when definitely not
  applicable) + chosen-diagnosis items — core rows badged in place,
  up to 10 prioritised additions shown, the rest behind More —
  (badged `For <dx>` / «لـ <dx>`) + pinned picks + custom/loose picks +
  the Do-not band, grouped under the usual Now/Tests/Treat/Disposition
  headings.
- **More (n)** («المزيد (n)») at the bottom reveals the rest of `PL`
  (n = hidden non-parent rows); expanded, it becomes **Show less**
  («عرض أقل»). It was called Other before 3.11.2; the name changed
  because revealing the rest is what it does.
- **Other** («أخرى») is now only the free-text box at the bottom of
  the Plan card, always visible in Smart (collapsed or expanded),
  Old, GUIDE and no-`PLANLINK` states: type anything not listed
  (up to 80 characters) and it becomes a selected plan item in your
  exact words, shown in the summary/handover, editable (Edit) and
  deletable (×), saved with the case/draft and kept across
  Smart/Old switching and diagnosis pick/unpick. It reuses
  `draft.plan` + `draft.pcs` (loose = Other group); there is no
  separate field to drift out of sync.
- **Old** shows every row with no More button. It exists so users
  with saved habits/cases are never forced into the new view. Since
  3.11.2 it still applies exact-choice specification (§5.1) — Old is
  the full list, not a licence to record a vague bundle.
- **`draft.pmode`** (`"smart"|"old"`, default `"smart"` in `blank()`)
  remembers the choice per case. A case saved before 3.11 has no
  `pmode`: if it already has plan picks it opens **Old** (do not hide
  context the user chose under the old view); if its plan is empty it
  opens Smart.
- **`legacy` is frozen at 178 keys** (173 `P` + 5 GUIDE prefixes, the
  complaints that existed when Smart shipped in 3.11.0). Only legacy
  complaints get Smart/Old buttons. A **future complaint** (new `P`
  with a spec entry but not in `legacy`) is Smart-only with no buttons,
  even if `pmode` says `"old"` — `plMode` forces `"smart"` for
  non-legacy. See §6.1 for the builder/test changes this requires.
- **No `planlink.js` = full list, no Smart/Old/More buttons (exact-choice specification and Other free text still work; the parser needs no data file).** Every consumer is
  behind a `typeof PLANLINK` guard (`plInfo()` returns `null`); a
  missing/failed data file (e.g. preview mirrors) degrades to the exact
  pre-Smart plan. `Other` complaint likewise gets no buttons.
- **Exact labels only.** Core/addition labels are shown exactly as
  listed: a visible parent (`pt`) heading never auto-expands to its
  children in Smart, and a `PLANLINK.dx` `hide` beats any parent/child
  expansion — dose-list and bundle children the data hid cannot return
  through a visible parent (this was review 04's main screen leak).
  A visible child drags in only its parent heading, unless that heading
  is hidden. The cap of 10 counts actionable additions only: a `pt`
  heading is badged in place without consuming a slot, and a `hid` row
  never consumes one either. An actually picked item always stays
  visible despite `hide` or the cap.
- Picking/unpicking a DDx chip re-renders the plan immediately
  (`cpDdxPick`); typing a diagnosis name refreshes debounced
  (`plDxChanged`, 250 ms). Structural strings go through `i18n.js`;
  diagnosis names and plan labels are medical content and are not
  translated.

### 5.1 Exact choices: no ambiguous plan bundle is newly selectable (3.11.2)

Nasser's rule: a case read later, after forgetting it, must never leave
the reader wondering what was actually done. A plan label that joins
alternatives or several distinct actions with `or` / `/` / `and` / `+` /
commas / semicolons — `ECG / SpO2`, `Admit / refer`,
`Blood gas (VBG/ABG)`, `Sepsis screen + lactate + cultures`, `FBC/U&E`,
long paragraph labels — is therefore **never newly selectable as a
whole**, in Smart core, diagnosis additions, More, Old, GUIDE generic
`PLAN`, or Smart-entry suggestions.

How it works:

- The compound parent label stays in `PL`/`PLAN` unchanged (ids and
  labels frozen) and is rendered as a heading/context with the prompt
  "Tap exactly what you did:" («حدّد ما فعلته بالضبط:»). Under it, each
  exact part is its own chip with its own R (awaited-result) button.
  Only the part text is saved (`draft.plan`, with `draft.pcs[part]` =
  the parent row's group, so summary grouping is unchanged), and only
  the part appears in the summary/handover — e.g. `Oral fluids` or
  `IV fluids`, never `Oral or IV fluids`.
- **Smart core parts are curated**, not parsed: `choice.split` in
  `tools/planlink-spec.json` covers 493 of the 889 unique core/ccSide/
  GUIDE-core labels with 1,675 exact parts (shared verb/object/
  condition distributed to each part); `choice.single` lists the other
  396 core labels kept as one item (below). The builder fails unless
  every core label is covered exactly once. Generated data:
  `PLANLINK.choice`.
- **Everything else** (diagnosis additions, More, Old, generic `PLAN`)
  uses the parser in `planchoice.js` (`plPartsParse`, wrapped by
  `plParts` which prefers curated `PLANLINK.choice`): semicolon
  clauses, colon context, comma segments, then `and`/`+` conjuncts and
  `or`/`/` alternatives, distributing shared verbs, modalities
  (`X-ray elbow/wrist/hand` → each site), suffix nouns
  (`Urology or oncology referral` → each referral), conditions and
  for/by tails. Inventory at 3.11.2: 4,558 unique actionable labels
  (4,538 complaint `PL` + 34 generic `PLAN`, overlapping); the parser
  splits 3,438 and leaves 1,120 single (321 by an explicit
  single-justification rule, the rest with no compound separator).
  Diagnosis-addition cap still counts parent additions (max 10);
  parts inside a shown parent are all available and do not consume
  extra slots. A picked part pins its parent group visible in Smart
  even if the diagnosis is unpicked or More is folded.
- **Kept single, with justification** (ticking means the whole stated
  thing; punctuation is not a choice): safety-net symptom lists
  (return triggers for one advice item); referral/admission/discharge
  criteria and conditional triggers (`Blood gas if severe, hypoxic,
  COPD or not responding`); standard named panels/procedures (`U&E`,
  `Group & crossmatch`, `Kidney function & electrolytes`,
  `Lying and standing BP`, `V/Q scan`); examination-scope lists
  ticked only when every listed site was examined (`Pulses, sensation,
  joints`); population/qualifier commas (`Pregnancy test, women`);
  dose/unit slashes and titration orders (`mg/kg`, `80 units/kg
  bolus, then 18 units/kg/h`); prohibition rows (never selectable,
  never split into orders). Lab lists are **not** kept as panels:
  `FBC, U&E, glucose, lipids` splits per test, because a later reader
  must know which tests were done.
- **Old cases are never rewritten.** A case/draft that already picked
  a compound parent keeps that exact label, shown pinned as
  "Previously selected — tap to remove" («مختار سابقًا — اضغط
  للإزالة»); tapping removes it, nothing auto-converts it to one or
  all parts (that would fabricate what was done), and its saved
  summary snapshot (`snap`) is untouched until the user re-saves.
  New picks can only be exact parts, a justified single, or Other
  free text.
- **Note alternatives (`ALTMAP`)** (dashed options inside a note, e.g.
  antibiotic choice) now store the exact chosen string (legacy numeric
  index still read) and appear in the summary in parentheses after
  the picked item/part, once. Before 3.11.2 the choice was lost in
  the summary.
- **Smart entry** suggests exact parts, not compound parents: a text
  mention matching one part suggests that part; an unmatched compound
  mention suggests its parts unchecked for the user to choose.
  Confirming goes through `cpPlanTap(part, parent, group)`.
- Adding a complaint/diagnosis/plan label (§6) must keep this true:
  a new core label needs a `choice.split` or `choice.single` entry
  (builder enforces coverage); a new non-core compound label must
  parse into stand-alone parts or gain a curated entry — check it
  with `test/plan-choice-3.11.2.js`, which asserts zero compound
  parent is rendered selectable in Smart/More/Old/GUIDE.

## 6. How to extend

### 6.1 Adding a new complaint

A new complaint must be a genuine presenting complaint, not a diagnosis,
built to the same standard as existing ones — no patchwork. Steps:

1. **Structure.** Add it to `cpx2.js` (`window.CPX2`) rather than
   `index.html` (push-size limit, §7), with a fresh, never-used prefix
   `P` (continue the `cq…` numbering). Include: `P`, summary phrase
   (`say`/`say_noun`), history/exam items with stable ids, red flags
   `RF` with matching `RFM`, `DX` entries (§6.2), `PL` rows with `dx`
   links, and `CALC`/`LIB` links where they exist. Add the name to
   `GROUPS` in `index.html` so it is selectable. If the name contains
   "or", do not ship it as one complaint — follow
   `docs/split-or-complaints.md` (`CCSPLIT` sides sharing one `P`).
2. **Spec entry.** Add `tools/planlink-spec.json` →
   `complaints["<P>"] = {cc, family, core:[…], sides?}` with an
   **authored** core (§3.3): pick the closest family (add a new family
   only for a genuinely recurring pattern, with taxonomy-style
   justification) and write the very common items for this complaint
   from its `PL` labels verbatim — there is no scorer to propose one.
   Add `sides` only where split sides genuinely differ. Apply §4: no
   antibiotic/CT/antithrombotic in core without a reasoned entry in
   the matching exception list. Add a `choice.split` (exact parts) or
   `choice.single` (justified single, §5.1) entry for every new core
   label — the builder fails without one.
3. **Do not add it to `legacy`.** The new complaint is Smart-only, no
   Smart/Old buttons. ⚠️ Current tooling assumes the 3.11.0 world: the
   builder hard-fails unless there are exactly 173 structures + 5
   GUIDE-only, and it *generates* `legacy` from all current structures;
   `test/planlink.js` hard-codes 215/173/5/3,335 and the frozen
   `LEGACY_FROZEN` list. So adding a complaint requires, in the same
   change: teach the builder to emit `legacy` from the frozen list
   (not from all structures), update the structure/selectable/dx
   counts in builder + test, and leave `LEGACY_FROZEN` itself
   untouched. If you skip this, the rebuild silently gives the new
   complaint Old buttons and the test fails — by design.
4. **Rebuild and test.** `node tools/planlink-build.js`, then the full
   gate list in §7. Also confirm search finds the complaint (abbreviation/
   synonym data in `qin.js`), the tour/settings are unaffected, and a
   typical-presentation scenario ranks its main diagnoses sensibly.

### 6.2 Adding a new diagnosis (to an existing or new complaint)

1. **DX entry** in that structure's `DX`: fresh dx `id` (never reuse an
   id inside the structure, even a deprecated one), `name`,
   `critical`, `commonness`, `for`/`against` referencing existing item
   ids with weights, `gate` if age/sex-limited. If the presentation
   needs new findings, add H/E items with new ids; red flags only
   appended at the tail with `RFM` extended to match.
2. **Plan link.** Point existing `PL` rows at it (`dx:[…, "<new id>"]`)
   and/or add new `PL` rows for its very common orders (class-only
   drugs, no invented doses). If no suitable row points at it, add a
   `dxAdd["<P>_<id>"] = [existing PL labels not in core]` authored
   addition, or — only if no honest label exists — a `dxExceptions`
   entry with a written reason. A critical diagnosis must not end up
   silent (no addition, no core tag): the gate fails. Never force a
   weak or wrong label just to clear the gate; a documented exception
   plus a content-round `PL` row is the honest route.
3. **Read/Rx/calculators.** Link a Read topic (`LIB`/`DXM2` key
   `<P>_<id>`; UptoNow topic id if one exists — link, never copy), an
   Rx card if real prescription content exists (`RXWARN` if there is a
   safety warning; `RXJUST` alone never shows a button), and a calculator
   in `CALC` if relevant. A
   critical diagnosis must end with a plan and a reading link; the
   round smoke tests enforce this.
4. **Rebuild and test** (§7), updating the hard-coded diagnosis-position
   count in `test/planlink.js` (3,335 at 3.11.0) to the new total.

### 6.3 Changing a plan label

Never edit a label in place. Per `docs/compatibility.md` rule 3:

1. Add the corrected text as a **new `PL` row** (same group, `dx`
   links, note/condition carried over); deprecate/hide the old row for
   new entry if the content rules require it, but keep it resolvable.
2. Add `PLALIAS["<complaint name>"]["<old label>"] = "<new label>"` in
   `index.html` (117 complaints / 572 aliases at 3.11.0) so saved picks
   map forward on edit. For "or" complaints the alias is copied to the
   sides at boot; key it by the compound/parent name as existing
   entries do.
3. **Update the spec in the same change**: any `core`/`sides`,
   `dxAdd`/`dxHide`, `choice` or exception text naming the old label
   must name the new one, then rebuild `planlink.js`. This is the one place the
   classification layer can silently rot — the builder/test turn a
   forgotten update into a loud failure (missing label), which is the
   point. Do not "fix" that failure by reverting the label change.

## 7. Tests, gates and pushing

There is no test runner; run gates directly with node from the repo
root. Non-zero exit = failure. Before any push, all of these must pass:

```
node tools/planlink-build.js --check   # spec ↔ structures consistent
node test/planlink.js                  # data gate (below)
node test/planlink-ui.js               # behaviour gate (below)
node test/compat-gate.js               # ids/P/RF order vs main baseline
node test/compat-fixtures.js           # old cases still resolve
node test/split-or-complaints.js       # 215 selectable, no compound names
node test/round2-smoke.js              # content totals, critical coverage
node test/round3-smoke.js              # Read/Rx/DDx integrity
node test/round4-smoke.js              # all-diagnoses audit invariants
node test/boot-dom.js                  # every script parses, tabs switch
node test/quick-entry.js               # Smart entry still suggests correctly
```

What the two planlink gates prove:

- **`test/planlink.js`** (pure node): `legacy` equals the frozen
  178-key list exactly; every selectable structure/GUIDE complaint has
  a core; every core/side label exists verbatim in that structure's
  `PL` (generic `PLAN` for the five), no duplicates, no
  `proh`/`hid`/template/dose-child in core, core size 3–12; no
  antibiotic/CT/antithrombotic core label outside the documented
  exception lists, and no stale exceptions; the Dyspnea/Pneumonia
  acceptance example (core contents, antibiotic only as a Pneumonia
  addition); visible additions contain no template row, no
  sepsis-bundle row for a non-sepsis-like diagnosis (`isSepsisDx`,
  with named cases: compound biliary name takes no bundle, true
  cholangitis/SBP keep their subset), no dose-list child, never more
  than 10; named wrong links from both reviews stay hidden;
  **zero silent critical positions and every silent position
  documented** (stale exceptions fail too); `planlink.js` ≤ 200,000
  bytes (97,292 currently). Current output:
  `planlink OK: legacy 178 | cores 178 ccSide 40 labels 1095 size
  min/median/max 3/5/10 | dx positions 3335 dx entries 165 exceptions
  23`, then `EMPTY additions … 356/3335 | common/very-common empty 184
  | critical empty 86` and `SILENT positions … 23 | silent critical 0 |
  documented dxExceptions 23`. The silent total is printed on purpose:
  it is a debt count, not a coverage claim.
- **`test/planlink-ui.js`** (183 checks): extracts the real
  plan functions from `index.html` and drives them on a DOM-free
  harness — Smart default (core + proh + `More (n)`, rest hidden, R
  buttons kept), More expand/fold, Other free entry always visible, Old shows all,
  picks pinned and surviving mode switches, diagnosis pick badges core
  rows in place and adds badged rows (including dragging a parent
  heading in for a child, heading before child) and unpicking keeps
  picks, additions capped at 10 by priority with the overflow in More
  and a picked addition never capped, declared core order respected
  within group/section in Smart (Old keeps `p` order), `ccSide`
  preferred over `cc[P]` (including side-only data, legacy buttons
  unchanged), `PLANLINK.dx` add/hide overrides, exact-label contract
  (parent never expands, `hide` beats expansion, picked item stays),
  cap counts actionable additions only (`hid`/`pt` eat no slot),
  typed DDx refresh,
  **no PLANLINK = exact old plan with no buttons** (CPX and
  GUIDE), future complaint Smart-only despite `pmode:"old"`, pre-3.11
  case opens Old with picks / Smart without, GUIDE-only core from
  generic `PLAN`, `Other` complaint buttonless, honest hint/what's-new
  wording (no "most usual orders appear first"), version fingerprints
  (`APPV`, every `?v=`, `sw.js` cache + `FILES`, what's-new) and i18n
  strings («ذكي»/«قديم»/«لـ»/«أخرى (7)»/«عرض أقل»).
- **`test/compat-gate.js`** compares identifiers and RF order against
  `test/compat-baseline.json` (content as shipped on `main`) and checks
  referential integrity, including `PL[].dx` pointing at real
  diagnoses. It does **not** see plan labels or their order — that gap
  is exactly why `test/planlink.js` exists. Declared removals with a
  migration go in `test/compat-allow.json`.

Pushing (GitHub connector, branch `v3` only): the connector rejects
request bodies over ~4.6 MB (HTTP 413), and `index.html` alone is
4,617,104 bytes currently — effectively at the limit, with no room to
grow. Therefore: **push one large file at a time** (`index.html` alone;
`planlink.js` alone; then small files together), keep new data in
separate files (`cpx2.js`, `planlink.js`, `r3rx.js`, `i18n.js`,
`qin.js` exist for this reason), and bump the version everywhere in the
same step as `index.html`: `APPV`, header version, every script `?v=`
fingerprint, `sw.js` `V="yourlog-<APPV>"` + `FILES`, and the what's-new
entry. `test/planlink-ui.js` checks the fingerprints match. Never push
to `main` without Nasser's decision (§2).

## 8. Honest limits — what needs human clinical review

### Adversarial reviews, re-check and blocker closure — read before trusting "Smart"

Two independent adversarial reviews measured the lists by hand and by
simulation; neither builder built nor repaired them. The first (03)
found the algorithmic cores were a do-not-miss bundle and the diagnosis
layer inherited templates/bundles/dose lists; the data was rebuilt
authored (§3.3). The second (04) re-checked the repair independently —
40 fresh complaints, 60 fresh diagnosis positions, all side cores, and
a screen simulation of what actually renders. It confirmed the data
repair was real (core median 11 → 5, templates 0, sides separated) but
found push-blockers: the UI expanded visible parents to their children
overriding `hide` (21 positions leaked hidden rows to the screen, 57
showed dose lists, 19 exceeded the cap of 10, the sepsis bundle showed
in Low BP core for everyone, and each antidote showed the other
diagnosis's antidote); **59 silent positions, 23 of them critical**
(Acute cholangitis, SBP, COVID-19, Adrenal crisis, Lithium toxicity,
Hodgkin/NHL…); poor safety cores in the fresh sample (Eye injury,
Perianal pain, ascites, Pregnancy emergency, Double vision, Spreading
skin redness with no antibiotic); the compound-name sepsis loophole;
small authored errors (MEN1, Graves, Syphilis…); and this document
contradicting itself with pre-repair numbers.

Those blockers were then closed, and the current measured state is:

- **Screen contract**: exact labels only — a parent never expands,
  `hide` wins, picked items stay, Old untouched; the cap counts
  actionable additions only (`hid`/`pt` eat no slot). Proven by
  `test/planlink-ui.js` (183/183), including the antidote and bundle
  cases. The gate now measures the same definition the screen shows.
- **Silent positions: 59 → 23, silent critical 23 → 0.** Each former
  silent position got an authored addition from existing labels in its
  own complaint, a core item that tags it, or a documented exception.
  The remaining 23 are all documented one by one in `dxExceptions`
  (missing `PL` row, normal variant, or paediatric out-of-scope) and
  the gate fails on any new silent critical or undocumented silent.
- **Empty additions: 398 → 356** of 3,335 (common/very-common 191 →
  184, critical 110 → 86); 333 of the 356 have a core row badged in
  place. The diagnosis layer is still thinnest for common diagnoses —
  a paragraph addition is common (1,512 positions have exactly one).
- **Cores**: median 5, max 10, 921 labels + 40 side cores (174 labels).
  The named poor cores were rebuilt from existing labels (eye shield /
  irrigation / eye team; proctoscopy + drainage; diagnostic tap before
  any diuretic; ABC + Rhesus/Anti-D without the pre-eclampsia detour;
  same-day eye/neurology for diplopia; antibiotic in the cellulitis
  side, drainage-first abscess side), and the material overuse named
  in the same sample was trimmed (prolactin for all weight gain, CT/
  urgent review for all haemoptysis, sling/collar for neck pain,
  blanket panels for itching/pallor/chronic pain…). Antibiotic-in-core
  exceptions: 18. CT exceptions: 4. Dangerous exceptions: 4. Each is
  conditional in its own label or the complaint itself is that
  condition — still a human-review list, not a sign-off.
- **Sepsis rule tightened** (`isSepsisDx`, §1.3): the compound
  `Cholecystitis / biliary colic / cholangitis` takes no bundle;
  true cholangitis/SBP keep cultures/lactate/antibiotics. Named cases
  are asserted in the gate.
- **Authored errors fixed**: MEN1 vitamin-D override removed (now a
  documented silent exception — no MEN1 screening label exists),
  Graves gained the eye-referral label (no antithyroid/beta-blocker
  label exists in that complaint — a content gap), Syphilis/PID/
  prerenal/cerebral-malaria/DRESS/thyrotoxicosis/bleeding-ulcer/
  vasovagal/referred-ear-pain wrong links hidden and named in the gate.
- **This document** now carries post-repair numbers throughout;
  pre-repair figures appear only as labelled review history.

None of that is a clinical sign-off: the numbers measure list shape and
screen behaviour, not whether each item is right. Until human review
happens, the honest description of Smart is "a short starting list per
complaint, with the chosen diagnosis's items marked" — not "the very
common orders for every complaint and diagnosis". Do not quote
gate-green or coverage counts as evidence of clinical quality; both
reviews showed they can be complete while the lists are wrong.

- **This layer is classification, not clinical sign-off.** Cores are
  authored complaint-by-complaint by an AI against guideline families;
  they have not had a full human internal-medicine review. Highest-risk
  review targets, in order: the **18 antibiotic-in-core exceptions**,
  the **4 CT exceptions**, the 4 dangerous exceptions, the 23 silent
  exceptions (each needs a `PL` row or a decision), positions whose
  only addition is one long paragraph, and P0-type items in
  life-threatening complaints. Known label gaps a content round should
  fill rather than force: COVID-19-specific, ascitic-tap in Abdominal
  pain, hydrocortisone in Altered consciousness, lithium level/dialysis,
  MEN1 screening, antithyroid/beta-blocker in Abnormal thyroid test,
  BV treatment, pregnancy test in Genital discharge, analgesia in
  Perianal pain. "Very common" is a contextual clinical
  judgement; local policy (antibiotic resistance, CT/endoscopy/cath-lab
  availability, referral pathways, TOXBASE) can legitimately change an
  item, and `per local policy` wording must not be stripped.
- **Thin structures give thin cores.** Some complaints have very few
  `PL` rows to classify (e.g. Abnormal lipid result, Stoma problem,
  High PSA result, Assault or abuse, Foot pain). Smart cannot surface
  what `PL` does not contain; enriching those `PL` lists is content
  work for human review, not a spec tweak. Foot pain and Abnormal
  lipid result were already known to sit below the app's A-standard
  before Smart plan.
- **The silent exceptions** assert "no honest label exists in this
  complaint". Each has a written reason in the spec; re-check them
  whenever `PL` content changes, and prefer a proper new `PL` row +
  `PL[].dx` link over an authored `dxAdd` when doing content work.
- **Pre-existing dose text** in some `PL` labels and Rx cards predates
  this layer and still needs human dose/contraindication review
  (pregnancy, renal/hepatic impairment, interactions). Smart plan
  neither adds nor validates doses (§4 rule 5).
- **Guideline currency:** several family sources are summaries, and
  some families were built from named-guidance principle without a
  verified link (§3.4). Match each family to its current guideline text
  and to the diagnosis's UptoNow Read topic before treating a core as
  approved.
- **Scope:** adults (16+) general internal medicine. Paediatrics is out
  of scope (see `docs/scope.md`); do not derive child cores from adult
  families. Complex pregnancy, severe immunosuppression, active
  cancer and end-of-life care are only shallowly covered by the
  families and need specialist-reviewed additions, not generalisation.
- **Known mechanical limits:** additions resolve by exact diagnosis
  name (a renamed diagnosis breaks typed-name matching until re-picked;
  saved `ddx` names are snapshots); a label claimed by two chosen
  diagnoses badges only the first; duplicate labels inside one
  structure (7 cases) are treated as one for visibility. None of
  these can lose a saved pick (§4 rule 7), but a reviewer should know
  they exist.
