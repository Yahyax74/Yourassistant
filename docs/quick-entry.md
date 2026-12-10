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
