# Quick finding entry (3.6.0)

Three layers over the existing chip form; no data or saved-case format
change. Selections still go through `cpTap` into `qa[P_itemid]`.
Implementation: `qin.js`, inlined verbatim into `index.html` (3.6.1) so
preview/service-worker can never serve a mismatched module version; the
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
Type or dictate (Web Speech where the browser supports it; absence
breaks nothing) a sentence in Arabic, English or mixed, e.g.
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
