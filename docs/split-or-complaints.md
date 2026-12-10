# Split "X or Y" complaints (3.5.0)

Nasser's reason: a summary could say "X or Y" when he meant only one of
them. Every complaint whose name contained "or" is now two (or three)
separate selectable complaints, with exactly the same structure.

## Mechanism

- The compound entry stays in `CPX` as the single shared structure and as
  the resolvable name for cases saved before the split. It no longer
  appears in groups or search.
- Each side is derived at runtime (`CCSPLIT` in index.html, right after
  the CPX2 merge and before DXK is built) as a shallow copy sharing every
  array by reference: history/exam items and ids, red flags and order,
  DDx and weights, plan, Read/Rx/calculator links. Only the summary
  phrase (`say`/`say_noun`) is set to the one chosen side, plus any
  finding/red-flag text that literally repeated the compound name
  (Floaters/Flashes) is rephrased to the chosen side. Editing the
  compound structure edits both sides; they cannot drift apart.
- Groups, search, mechanism-routing targets, calculator links
  (`CXL_LINKS`) and plan aliases (`PLALIAS`) are expanded to the sides.
- Exception: "Shoulder pain" already existed as its own complaint, so it
  keeps its dedicated structure; only "Neck pain" is derived from
  "Neck or shoulder pain".

## Old cases

- A case saved as "X or Y" opens with its full structure and its saved
  summary snapshot is shown exactly as saved.
- Editing it and re-saving without changing the complaint keeps the
  compound name (we cannot know which side was meant).
- Changing it to one side keeps every answer (same structure/prefix),
  and the regenerated summary then names only that side.
- Handover/QR import accepts compound names, so an old shared case keeps
  its structure instead of degrading to "Other".

## The 36 splits (74 sides; selectable complaints 178 -> 215)

| Before | After | Shared prefix |
|---|---|---|
| Acid-base or magnesium problem | Acid-base problem · Magnesium problem | cq83 |
| Alcohol or drug use problem | Alcohol use problem · Drug use problem | cq169 |
| Assault or abuse | Assault · Abuse | cq173 |
| Blue lips or fingers | Blue lips · Blue fingers | cq154 |
| Breast lump or change | Breast lump · Breast change | cq87 |
| Confusion or memory loss | Confusion · Memory loss | cq62 |
| Ear pain or discharge | Ear pain · Ear discharge | cq59 |
| Elbow, wrist or hand pain | Elbow pain · Wrist pain · Hand pain | cq150 |
| Falls or unsteady walking | Falls · Unsteady walking | cq68 |
| Fever or pain after an operation | Fever after an operation · Pain after an operation | cq147 |
| Floaters or flashes | Floaters · Flashes | cq128 |
| Foreign body or choking | Foreign body · Choking | cq136 |
| Frothy urine or protein in urine | Frothy urine · Protein in urine | cq145 |
| HIV or AIDS-related problem | HIV-related problem · AIDS-related problem | cq89 |
| Heat, cold or near-drowning | Heat exposure · Cold exposure · Near-drowning | cq74 |
| High mood or mania | High mood · Mania | cq117 |
| Hives or swelling | Hives · Swelling | cq82 |
| Hot flushes or menopausal symptoms | Hot flushes · Menopausal symptoms | cq165 |
| Knee or ankle injury | Knee injury · Ankle injury | cq96 |
| Leg pain on walking or cold leg | Leg pain on walking · Cold leg | cq105 |
| Loss of smell or taste | Loss of smell · Loss of taste | cq135 |
| Missed or absent periods | Missed periods · Absent periods | cq85 |
| Neck or shoulder pain | Neck pain · Shoulder pain | cq90 |
| Needlestick or body-fluid exposure | Needlestick · Body-fluid exposure | cq148 |
| Noisy breathing or hoarse voice | Noisy breathing · Hoarse voice | cq70 |
| Perianal pain or lump | Perianal pain · Perianal lump | cq111 |
| Postpartum fever or bleeding | Postpartum fever · Postpartum bleeding | cq115 |
| Psychosis or strange beliefs | Psychosis · Strange beliefs | cq118 |
| Scrotal swelling or pain | Scrotal swelling · Scrotal pain | cq107 |
| Sinus pain or congestion | Sinus pain · Sinus congestion | cq134 |
| Skin abscess or spreading redness | Skin abscess · Spreading skin redness | cq129 |
| Skin lesion or mole | Skin lesion · Mole | cq110 |
| Snoring or witnessed pauses in breathing | Snoring · Witnessed pauses in breathing | cq140 |
| Stroke or TIA | Stroke · TIA | cq92 |
| Toothache or dental problem | Toothache · Dental problem | cq84 |
| Vaginal bulge or something coming down | Vaginal bulge · Something coming down | cq162 |

## Clinical notes (same structure kept, as requested)

- Stroke / TIA: time course differs (persisting vs resolved); the shared
  items already ask onset/duration/resolution, so the chosen side plus
  those answers carry the distinction.
- Acid-base problem / Magnesium problem and Frothy urine / Protein in
  urine: result-type entries; the side names the abnormal result meant.
- HIV-related / AIDS-related: stage distinction is in the name chosen.
- Assault / Abuse: safeguarding pathways differ locally; structure and
  red flags are shared, local pathway review still applies.
- Heat exposure / Cold exposure / Near-drowning: different mechanisms,
  shared environmental-injury structure.
- Fever after an operation / Pain after an operation, Foreign body /
  Choking, Confusion / Memory loss, Falls / Unsteady walking, Hives /
  Swelling, Blue lips / Blue fingers, Leg pain on walking / Cold leg,
  Snoring / Witnessed pauses in breathing, High mood / Mania, Psychosis /
  Strange beliefs: acuity/severity/site distinctions carried by the
  chosen side and the shared discriminating items.
- Missed periods / Absent periods, Vaginal bulge / Something coming
  down, Hot flushes / Menopausal symptoms, Toothache / Dental problem,
  Skin lesion / Mole, Breast lump / Breast change: near-synonym or
  subset pairs; split anyway so the summary says what was meant.
- Site pairs (Elbow/Wrist/Hand pain, Knee/Ankle injury, Neck pain,
  Ear pain/discharge, Sinus pain/congestion, Loss of smell/taste,
  Perianal pain/lump, Scrotal swelling/pain, Postpartum fever/bleeding,
  Skin abscess/Spreading skin redness, Floaters/Flashes, Noisy
  breathing/Hoarse voice, Alcohol/Drug use problem, Needlestick/
  Body-fluid exposure): same structure, side names the site/problem.

## Verification

`test/split-or-complaints.js`: for every side, search finds it, DDx
suggests from typical findings, Read/Rx buttons render, generated
summary/final text/case label contain no compound name; for every old
compound, an old case opens, its snapshot is preserved, and correcting
to one side keeps all answers. Compat gate unchanged (174 source
complaints, 16,004 items): no id deleted, renamed or reused, red-flag
order untouched.
