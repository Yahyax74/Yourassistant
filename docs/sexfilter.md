# Sex-specific diagnosis filter (3.11.4)

Classification is authored in `tools/sexfilter-build.js` and generated to
`sexfilter.js` (`window.SEXF`). Do not hand-edit the generated file.

- 3,352 diagnosis positions (174 structures, counted once): 229 female-only
  (163 unique names), 53 male-only (40 unique names), 29 position overrides,
  26 mixed-name positions kept visible to both sexes (e.g.
  "Torsion (ovary, testis) / PID", "Bladder or prostate cancer") because one
  limb is a real diagnosis for the other sex.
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
