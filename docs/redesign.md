# Redesign 4.0 — "Clinical calm, one colour leads"

Presentation layer only (`<style id="yl-redesign">` at the end of
`index.html`, plus three display tweaks). No logic, data, item/dx/
complaint ids, red-flag order or saved-case formats changed; the
compatibility gate is the proof.

## System
- One token set (light + dark + auto): violet `#5B4BE0` on lavender
  `#F4F3F8`, white cards, radii 16/24/pill, two shadows, spacing on
  multiples of 4, type anchored at 27/19/15.5/14/12.5/11.
- Small-text contrast ≥ 4.5:1 (muted, accent, danger, negative —
  asserted in `test/redesign.js`). The circular `--bad-soft` token
  in the light theme is fixed.
- Library colour survives only as small accents; every screen uses
  the same palette, cards, buttons and sheets.

## Chips
Neutral = white with outline. Positive = filled violet with ✓.
Negative = grey-blue with ✕. Red is reserved for red flags,
can't-miss and danger actions. Two-to-three-row sideways scrolling
with the design edge-fade is unchanged; touch height 44px.

## Chrome (fixed layers)
- One opaque blurred header (logo, version, tour, Summary, count);
  the step bar sticks directly beneath it, opaque, so chips never
  show through. Desktop: header/nav/action bar share the 720px
  content column instead of stretching full width.
- Bottom navigation is a floating pill; the contextual action bar
  (Back | Next) floats above it. Body bottom padding guarantees
  the last row — including Settings danger zone / delete — is
  always reachable and never covered.
- The mystery floating "S" button is gone: **Summary** is a labelled
  pill inside the header, so it covers nothing, ever. Its badge and
  sheet behaviour are unchanged.
- "Type findings" (اكتب النتائج) was a sticky dark pill within thumb
  reach; since 3.10.6 (Nasser) it is one button at the top of the
  case form beside Calculators / Tasks & Notes / Summary / Full form,
  searching every section together — see docs/quick-entry.md.

## Review
Red-flag card carries real danger colour with larger checkboxes.
Each suggested diagnosis is its own card with a relative meter bar
(exp(rank/3) share vs the leader — order only, no invented
percentages), can't-miss in danger tint, Supports/Against and
Read/Rx/Calculator actions unified as pills.

## Screens
Today: calmer hero, proportional stats, compact notices. Empty
Cases/Log states are centred cards with a clear next action.
Settings: same cards/eyebrows, language buttons show ✓ on the
active choice, danger zone fully visible. Draft timestamps are
bidi-isolated so they read correctly inside Arabic. Motion is a
uniform 180ms, disabled under prefers-reduced-motion.
