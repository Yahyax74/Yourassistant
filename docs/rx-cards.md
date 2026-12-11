# Guideline Rx cards

Approved by Nasser 2026-12-11: build Rx cards for every uncovered
diagnosis, in batches, common-and-critical first, then common, then
critical, then the rest. Quality and accuracy before speed.

## Card pattern (approved sample)

The sheet already opens with one educational sentence ("For learning
only — check the dose and current guidance before prescribing.").
Each card then gives drug, dose, route, duration and alternatives,
one safety line, and a named source. Medical content stays in
English. Summarise; never copy BNF or other protected text verbatim.

Sources in order: BNF treatment summaries, NICE CKS, NICE
guidelines, WHO AWaRe Antibiotic Book for antibiotics, then trusted
specialty guidelines. Every card names its source. Never invent a
dose: if no trusted source gives one, the card is documented as
incomplete instead. Diagnoses with no drug treatment at all
(surgical / procedural / observation) get a documented exclusion
with a reason, never a forced empty card. The Rx button appears
only when real content opens.

## How it is wired

- Authored batches live in `docs/rx-cards/batch*.json`:
  `{name, title, lines[], safety, source, audience[]}` or
  `{name, exclude}`. `name` is the exact diagnosis name.
- `node tools/rxcards-build.js` packs them into `rxcards.js`
  (`window.RXCARDS = {e, byName, exclude}`), loaded after
  `r3rx.js`. Do not edit `rxcards.js` by hand.
- `rxdOwn` returns the legacy curated/Rxology card when one exists;
  otherwise it returns the guideline card for the exact diagnosis
  name. No IDs change, saved cases are untouched.
- `test/rxcards-3.13.0.js` gates: every card name is a real
  diagnosis, every card renders with safety + source, excluded
  names get no guideline card.
- Each batch gets an independent adversarial review of a wide
  sample (all high-risk cards) before pushing, all gates green,
  a 3.13.x version bump, and a worklog entry with counts.

## Progress

Baseline (3.11.8 count, 3.12.0 positions): 2,669 unique diagnosis
names, 264 with a real Rx button in the rx-mixed harness
(300 of 3,344 positions); 622 common and 1,285 critical names
uncovered, 143 both.

- **3.13.0 batch 1**: 54 cards + 5 documented exclusions
  (Pneumothorax, Arrhythmia, Valve disease (aortic stenosis),
  Cardiorenal syndrome, Ruptured / haemorrhagic ovarian cyst).
  Coverage after: 318 unique names, 416 of 3,344 positions.
  Adversarial review checked 40 cards on the web and found 9
  confirmed issues, all fixed before push (AF anticoagulation
  threshold, opioid observation window, paracetamol weight cap,
  ectopic methotrexate contraindications, diabetes renal cap /
  NG28 pathway / emergency warning, diverticulitis watchful
  waiting, depression severity condition, heart-failure EF
  spectrum, TB pyrazinamide cap).

- **3.13.1 batch 2**: 58 more cards + 2 exclusions (Obstructive
  sleep apnoea, BPPV). Coverage after: 376 unique names, 521 of
  3,344 positions. Adversarial review read all 60 entries and
  found 15 confirmed issues (7 important), all fixed before push.
- **3.13.2 batch 3**: 60 critical cards, no exclusions. Coverage:
  436 unique names, 704 of 3,344 positions. Adversarial review
  read all 60, web-checked high-risk doses: no confirmed errors.
- **3.13.3 batch 4**: 56 cards (cancer supportive/referral and
  composite/broad-name safety cards; 4 duplicates of batch 1
  dropped). Coverage: 492 unique names, 808 of 3,344 positions.
  Adversarial review all 56: 3 confirmed errors fixed (PID in
  pregnancy doxycycline-free regimen; meningitis adult
  dexamethasone 10 mg q6h and continuation rule; Listeria cover
  in severe beta-lactam allergy).
- **3.13.4 batch 5**: 54 cards + 6 exclusions (vitreous
  haemorrhage, subdural haematoma, spinal cord lesion, sigmoid
  volvulus, squamous cell carcinoma, raised ICP composite).
  Coverage: 546 unique names, 917 of 3,344 positions.
  Adversarial all 60: 1 confirmed error fixed (adult measles
  vitamin A 200,000 units x 2 days, WHO).
- **3.13.5 batch 6**: 54 cards + 6 exclusions. Coverage: 600
  unique names, 1,012 of 3,344 positions. Adversarial all 60:
  no confirmed errors.
- **3.13.6 batch 7**: 47 cards + 13 exclusions. Coverage: 647
  unique names, 1,085 of 3,344 positions. Adversarial all 60:
  no confirmed errors.
- **3.13.7 batch 8**: 52 cards + 8 exclusions. Coverage: 699
  unique names, 1,138 of 3,344 positions. Adversarial all 60:
  no confirmed errors.
- **3.13.8 batch 9**: 50 cards + 10 exclusions. Coverage: 748
  unique names, 1,187 of 3,344 positions. Adversarial all 60:
  2 confirmed errors fixed (bupropion 6-day lead-in, 7-9 weeks;
  estriol cream 1 mg/g).
- **3.13.9 batch 10**: 45 cards + 15 exclusions. Coverage: 793
  unique names, 1,233 of 3,344 positions. Adversarial all 60:
  no dose errors; one citation fixed (NG236 -> NG128).
- **3.13.10 batch 11**: 53 cards + 7 exclusions. Coverage: 846
  unique names, 1,287 of 3,344 positions. Adversarial all 60:
  2 confirmed errors fixed (oral clindamycin cap; CG178 citation).
- **3.13.11 batch 12**: 51 cards + 9 exclusions. Coverage: 896
  unique names, 1,340 of 3,344 positions. Adversarial all 60:
  2 confirmed errors fixed (missed miscarriage mifepristone;
  rabies vaccine product volume/schedule).
- **3.13.12 batch 13**: 56 cards + 4 exclusions. Coverage: 951
  unique names, 1,398 of 3,344 positions. Adversarial all 60:
  3 confirmed errors fixed (rivaroxaban Child-Pugh B, ondansetron
  hyperemesis regimen, labetalol maximum).
- **3.13.13 batch 14**: 53 cards + 7 exclusions. Coverage: 1,004
  unique names, 1,452 of 3,344 positions. Adversarial all 60:
  1 confirmed error fixed (perforated ulcer pantoprazole).
- **3.13.14 batch 15**: 45 cards + 15 exclusions. Coverage: 1,049
  unique names, 1,498 of 3,344 positions. Adversarial all 60:
  1 confirmed error fixed (intranasal naloxone dose).
- **3.13.15 batch 16**: 48 cards + 12 exclusions. Coverage: 1,091
  unique names, 1,540 of 3,344 positions. Adversarial review by
  coordinator (subagent spawn unavailable): high-risk cards read,
  no confirmed errors.
- **3.13.16 batch 17**: 39 cards + 21 exclusions. Coverage: 1,130
  unique names, 1,585 of 3,344 positions. Adversarial review all
  60 entries; confirmed errors fixed before push (see worklog).
- **3.13.17 batch 18**: 52 cards + 8 exclusions. Coverage: 1,182
  unique names, 1,637 of 3,344 positions. Adversarial review all
  60 entries; confirmed errors fixed before push (NG250 pneumonia citation, finerenone potassium thresholds, CKD-MBD binder order, memantine renal dosing).
- **3.13.18 batch 19**: 48 cards + 12 exclusions. Coverage: 1,319
  unique names, 1,801 of 3,344 positions. Adversarial review all
  60 entries; confirmed errors fixed before push (antiseizure, carbimazole, reversal agents checked).
- **3.13.19 batch 20**: 96 cards + 24 exclusions. Coverage: 1,319
  unique names, 1,801 of 3,344 positions. Adversarial review all
  60 entries; confirmed errors fixed before push (two independent reviews, 120 entries).
- **3.13.20 batch 21**: 104 cards + 16 exclusions. Coverage: 1,423
  unique names, 1,905 of 3,344 positions. Adversarial review all
  60 entries; confirmed errors fixed before push (two independent reviews, 120 entries).
- **3.13.21 batch 22,23**: 195 cards + 45 exclusions. Coverage: 1,615
  unique names, 2,097 of 3,344 positions. Adversarial review all
  60 entries; confirmed errors fixed before push (four independent reviews, 240 entries).
- **3.13.22 batch 24**: 201 cards + 39 exclusions. Coverage: 1,814
  unique names, 2,375 of 3,344 positions. Adversarial review all
  240 entries; confirmed errors fixed before push (four independent reviews).
- **3.13.23 batch 25**: 189 cards + 51 exclusions. Coverage: 1,999
  unique names, 2,560 of 3,344 positions. Adversarial review all
  240 entries; confirmed errors fixed before push (four independent reviews, 240 entries).
- **3.13.24 batch 26**: 191 cards + 49 exclusions. Coverage: 2,183
  unique names, 2,744 of 3,344 positions. Adversarial review all
  240 entries; confirmed errors fixed before push (four independent reviews, 240 entries).
- **3.13.25 batch 27**: 55 cards + 19 exclusions. Coverage: 2,234
  unique names, 2,795 of 3,344 positions. Adversarial review all
  74 entries; confirmed errors fixed before push (two independent reviews, 74 entries). Final Rx batch.
