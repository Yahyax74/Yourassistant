# Quick finding entry (3.6.0)

Three layers over the existing chip form; no data or saved-case format
change. Selections still go through `cpTap` into `qa[P_itemid]`.
Implementation: `qin.js` (inlined 3.6.1-3.8.3; external version-stamped
`qin.js?v=…` from 3.9.0 because inlining pushed index.html over the
push size limit — the stamp plus network-first SW prevent skew); the
app publishes a `window.QINAPP` bridge from inside its IIFE, which is
the only way qin.js reaches CP2/draft/cpTap (they are not globals —
referencing them bare was the 3.6.0 dead-in-browser bug).

## 1. Instant finding search
A search box above History and above Examination filters the current
complaint's items as you type — English, Arabic, synonyms and
abbreviations (SOB, GTN, تعرق, ضيق نفس). Tapping a result is the normal
chip tap (yes / no / clear). Clearing restores the full list with its
state untouched.

## 2. Free text → suggested findings
Type a sentence in Arabic, English or mixed, e.g.
«ألم صدري ضاغط من ساعتين يمتد لليد اليسرى مع تعرق، لا ضيق نفس».
Offline matching against the complaint's own items plus an Arabic
clinical synonym dictionary proposes findings marked Yes/No, with the
matched term shown. Negation (لا، بدون، ولا، no, denies, without) is
handled; a stated duration is proposed separately. **Nothing is saved
until the user confirms** — per item (checkboxes) or in batch.
Alternatives inside a single-choice group and history/exam duplicates
of the same finding are shown unchecked. Words that matched nothing
stay visible, never swallowed.

Measured on `test/quick-entry.js` (7 realistic Arabic/English sentences,
5 complaints): recall 24/24 expected findings, precision 24/34
strictly (extras are mostly plausible alternatives/duplicates shown
for review), search <16 ms per query on the largest complaint.

## 3. Rational ordering (Nasser's rule)
Sections keep the logical structure of taking a history — onset, site,
character, associated, risks… are never mixed by a blind score.
Inside a section: essential items first (red-flag linked, then key
evidence for a critical diagnosis, then tier-1), then the most
discriminating for the DDx (weight × IDF), then authored order.
Single-choice scales (onset, severity, duration options) and authored
clusters keep their authored order because the scale is the logic.
Ordering is computed from content only and is stable while tapping —
no live re-sorting. Example, Chest pain → Associated symptoms now
starts: pain after retching/vomit, fainted, short of breath, purulent
sputum, sweating, palpitations, fever… with "None" last.

"Rest negative" per section sets the remaining unanswered items to No;
items feeding red flags are included only after an explicit confirm.

## Deferred: typical-case templates
Not built. A preset derived from a diagnosis's top evidence would be
filler that pre-answers findings the clinician has not taken, and a
hand-built template set needs clinical authoring per complaint.
Revisit only as authored, reviewed presets — never auto-generated.

## 3.7.0 — deeper language understanding + complaint search synonyms
- Negation is token-scope based in Arabic (fusha + Saudi/Gulf, Egyptian,
  Levantine: مافي/ما فيه/بدون/مش عنده/ينفي/أنكر/خالٍ من/ولا...ولا) and
  English (no/not/denies/without/negative for/free of/absent/nil/-ve,
  neither...nor, no X or Y), including postposed forms (ضيق تنفس: لا,
  SOB negative) and list scope (بدون تعرق وغثيان both No; بدون تعرق مع
  غثيان resets). Exceptions (ما في ألم إلا عند المشي), double negation
  (لا ينفي) and "ruled out" are flagged ambiguous and left unchecked.
  Inability is positive: مش قادر يتنفس / ما يقدر يبلع.
- Spelling: hamza/taa-marbuta/alef-maqsura, tatweel, Arabic-Indic and
  Eastern digits, joined writing (ضيقتنفس), one-letter slips on long
  words (low confidence, unchecked), US/UK spelling, abbreviations and
  note symbols (SOB, CP, N/V, c/o, o/e, PMH, +ve/-ve, ↑↓, w/, w/o, x2d,
  3/7). Dialect synonyms expanded across concepts (كتمة/نهجان، ترجيع،
  لوعة، سخونة، زغللة...). Each suggestion shows the matched phrase and a
  confidence level; low/ambiguous/conflict/duplicate start unchecked.
- Complaint search: CCSYN gives every one of the 215 selectable
  complaints abbreviations and Arabic/English/dialect synonyms
  (SOB/كتمة، CP، HA، LOC، N/V، PR/PV bleeding، كحة، ترجيع، سخونة،
  دوخة...). Ambiguous abbreviations (CP, LOC, MS, PE, N/V) show all
  reasonable candidates ranked, with the matched term shown on the chip.
- Tests: test/quick-entry-corpus.js — 134 Arabic/English/mixed
  sentences: recall 261/273 (96%), reversed-negation errors 0 in both
  languages, checked-by-default precision 55% (extras are mostly
  reasonable alternatives shown for review; nothing saves unconfirmed).
  Complaint search verified for all 215 complaints by main synonym.

## 3.9.0 — swipe strips, free-text sheet everywhere, wider language
- Option strips restored (Nasser): each question shows its options in
  at most 2-3 rows; beyond that they scroll sideways by swipe inside
  the same space instead of wrapping and lengthening the page. A
  `chipWrap` CSS override (present on main too) had killed the
  original `.blk` grid strip; other option rows (`.strip`, Rx/library
  chips) still scrolled, which is the pattern restored. Few options
  (<=6) wrap; many swipe (2 rows, 3 when >9). The cue that more
  exists is design only — edge fade (`.blk.fr/.fl` masks, updated live
  on scroll) and the last chip cut off — no button, no text. The
  first selected chip is scrolled into view on render so a previous
  selection is not hidden off-strip; instant search still surfaces
  folded items above the list. Ordering unchanged (essential, then
  discriminating, inside logical sections).
- Free text is now a "Type findings — اكتب النتائج" button opening a
  sheet (like Full form), not a permanent bar. The button is in
  History, Exam, Red flags, Plan and Past history. One sentence is
  parsed against everything: history + exam findings together
  (grouped under their headings), plan orders/tests mentioned
  (separate group, unchecked by default — an order is a decision;
  prohibition rows never suggested; applied via cpPlanTap), explicit
  numbers for numeric fields that exist in the complaint (pain
  score, temperature, SpO2, glucose, Hb, electrolytes...), and
  duration. Red flags are not ticked from text: they derive from
  confirmed findings, so confirming a finding raises its flag.
  Nothing saves without confirmation; ambiguous/low/conflict/
  duplicate suggestions start unchecked; unmatched words stay visible.
- Wider understanding: concept dictionary roughly doubled (~230 new
  concepts: exam signs, labs, drug classes, gynae/psych/geriatric/
  exposure phrasing, patient expressions in fusha + dialects), plus
  derivation from the current complaint's own items — label/phrase
  token matching with stemming and patient synonym words
  (ache/hurt->pain, swollen->swelling, belly->abdominal...), and a
  single distinctive token (rare within this complaint) suffices at
  low confidence. Idiom scope fix: ما له نفس للاكل ونقص وزنه keeps
  the weight loss positive without weakening ينفي ضيق النفس والتعرق.
- Corpus: 185 sentences (51 new, varied sections): recall 351/363
  (96.7%), reversed-negation errors 0, checked-by-default precision
  50.8% honestly — broader matching proposes more plausible extras
  for review; nothing saves unconfirmed. DOM test (48 checks) drives
  the real listeners: button opens sheet from History and Exam,
  one sentence proposes grouped History + Examination + Plan,
  plan unchecked by default and applied only when confirmed, sheet
  closes after confirm; swipe CSS/rows/fade asserted.

## 3.9.1 — visible scroll cue, exam context, ECG order words
- Browser test of 3.9.0: the 30px mask fade was not visible (chips
  cut abruptly; +Other wholly off-screen with no partial chip), and
  «بالفحص تعرق وبارد» pre-checked Cold weather. Fixes:
- Scroll cue: strips are wrapped in `.blkw`; a tinted gradient with
  a chevron overlays the physical edge that still has options beyond
  it (design, not a button), widened chip mask 30->46px. cpStripOne
  is RTL-aware (Chrome negative scrollLeft) and updates on scroll.
  test/strip-fade.js (17 checks) drives the shipped updater with
  browser-geometry values LTR/RTL at start/middle/end/no-overflow.
  Local Chrome cannot launch in this VM (WebGL domain policy), so
  the visual screenshot check is the parent browser test.
- Context routing: exam cue (بالفحص/فحصه/on exam/o/e) routes «بارد»
  to Sweaty/clammy + Cold hands and suppresses weather/trigger
  history items; trigger cue (البرد يثيره/يزيد مع البرد/cold weather)
  routes to Cold weather and suppresses the clammy/cold signs.
  New clammy + cold-weather concepts.
- Plan words: «اطلب تخطيط» (تخطيط alone) and ekg match ECG plan
  items; words matched as plan/numbers are removed from the
  not-matched list (تروبونين was suggested yet listed unmatched);
  a plan-only sentence now renders its plan suggestions instead of
  "No findings matched".
- Corpus 191 sentences: recall 359/371 (96.8%), reversed-negation 0,
  checked precision 50.9%. Gates: compat, compat-fixtures,
  round2/3/4, ui-ddx, split-or (1295), quick-entry, quick-entry-dom
  (50), corpus (251 checks), tour-i18n, i18n-structural,
  i18n-tabs-dom, update-settings, strip-fade (17) OK.
  Version 3.9.1, v3 only; main and un/ untouched.

## 3.10.6 — one «اكتب النتائج» button at the top, search across every box
- Nasser, after trying it: the button should be one button at the top
  beside the four top buttons, and its search should suggest from
  every box together, not a button in each box showing only that box.
- The four top buttons in the case-form step bar are Calculators,
  Tasks & Notes, Summary and Full form; «✎ اكتب النتائج» now sits
  beside them (coach step bar, and the full-form bar beside Switch to
  Coach — only one bar renders at a time). All per-section
  «اكتب النتائج» buttons (History, Exam, Red flags, Plan, Past
  history) and the per-section instant-search boxes are removed;
  their function moved into the one sheet.
- Inside the sheet, typing suggests live (no need to tap Suggest):
  a short search returns instant hits from history, past history,
  examination and plan together; a full sentence is parsed across all
  sections as before (negation, synonyms, numbers, duration).
  Suggestions are grouped under History / Past history / Examination
  headings with Yes/No, then a Red flags group (flags the suggested
  positive findings would raise, or whose label matches the search —
  display only, flags still derive from confirmed findings and are
  never ticked from text), then Plan (separate group, unchecked by
  default, prohibitions never suggested), Numbers and Duration.
  Safety rules unchanged: nothing saves before confirmation;
  ambiguous/conflict/duplicate/low-confidence (including instant
  search hits) start unchecked; unmatched words stay visible; the
  user's own tick/untick choices survive live re-renders while typing.
- Tour steps and structural Arabic updated to describe the single
  top button. test/quick-entry-dom.js (56 checks) asserts exactly one
  top button beside the four, no button/search box inside any
  section, one live search returning History + Examination together,
  and one sentence proposing History + Past history + Examination +
  derived Red flags + Plan, confirmed through cpTap with ACS first.
  Version 3.10.6, v3 only; main and un/ untouched.

## 3.10.7 — renamed Smart entry / الإدخال الذكي, five buttons one row
- The feature is now «الإدخال الذكي» in Arabic and "Smart entry" in
  English everywhere the user sees it: top button, sheet title,
  tour, i18n dictionary. Historical What's-new entries keep the old
  name. Internal ids/classes (qin, data-qinopen) are unchanged.
- The five top buttons (Smart entry, Calculators, Tasks & Notes,
  Summary, Full form) always sit in a single row: title on its own
  line, buttons share the full width (flex nowrap, min-width:0),
  short labels Calcs / Tasks / Full below 640px with full names in
  aria-label/title, Smart entry filled violet and wider. In Full
  form mode Smart entry stays in the same row beside Switch to
  Coach. Asserted in test/colors-settings.js and
  test/quick-entry-dom.js.
- The microphone/dictation button was removed from the sheet in
  3.10.7 at Nasser's request: recognition quality was poor and it
  had no need now. The Web Speech handler is kept intact behind
  `QIN_MIC=false` in qin.js, so restoring it later is flipping that
  one flag (button markup, handler and i18n strings all remain).

## 3.10.8 — short names, duration reflection
- Top row labels shortened at Nasser's request and shown always:
  Smart entry / Calcs / Notes / Summary / Full (الإدخال الذكي /
  الحاسبات / ملاحظات / الملخص / الكامل). «Tasks & Notes» is now
  «Notes» / «ملاحظات» on the button, its sheet title and the tour.
  The short/long label pair that blanked names at 400–639px is gone.
- A confirmed duration (e.g. «من ساعتين» → 2 hours) now reflects in
  the complaint duration number field and unit segment as well as
  the summary: syncDur() writes #dnnum and toggles the unit buttons
  instead of only a removed range slider.
