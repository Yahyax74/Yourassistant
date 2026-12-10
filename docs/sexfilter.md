# Sex-specific diagnosis filter (3.11.4, mixed names 3.11.5)

Classification is authored in `tools/sexfilter-build.js` and generated to
`sexfilter.js` (`window.SEXF`). Do not hand-edit the generated file.

- 3,352 diagnosis positions (174 structures, counted once): 229 female-only
  (163 unique names), 53 male-only (40 unique names), 29 position overrides,
  26 mixed-name positions split by `SEXF.VAR` into exact sex-specific
  variants (3.11.5): a male case sees "Testicular torsion" alone, a female
  case "Ovarian torsion" and "Pelvic inflammatory disease (PID)" as separate
  picks, and likewise at every mixed position. A position with no limb for
  that sex (e.g. "Normal discharge" in a male case) hides. Each variant is
  picked and summarised by its exact name; plan/Read/Rx/calculator links
  resolve back to the original diagnosis id. Blank sex shows every variant
  as its own exact pick. A saved case that chose the older combined name
  keeps it exactly as saved, with a note and a remove button — never
  silently converted to one limb.
- Also gated: 397 history/exam item positions, 98 plan rows, 73 red flags.
  Partner/family-history items and mixed labels stay visible.
- Blank sex hides nothing. Changing sex never deletes a chosen complaint or
  diagnosis: incompatible picks stay visible with a warning and a remove
  button; ticked findings/plan items use "Hidden for this patient".
- Applies to Most likely, DO NOT MISS, own picks, Hmm?, plan additions,
  Smart entry suggestions and complaint choice. IDs, labels and saved
  selections are untouched; gates are applied in memory at complaint load.
- Near-exclusive classifications (e.g. lymphangioleiomyomatosis F, priapism M,
  endometriosis F, postpartum depression as maternal position) merit
  clinical sign-off. Prevalence alone never gates (breast diagnoses are
  mostly shared).
