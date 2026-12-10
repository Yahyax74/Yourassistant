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
- Smart entry (الإدخال الذكي, renamed in 3.10.7 from اكتب النتائج /
  Type findings) is one filled-violet button at the top of the case
  form; the five top buttons (Smart entry, Calculators, Tasks &
  Notes, Summary, Full form) always sit in a single row — short
  labels (Calcs / Tasks / Full) until 640px, full names in
  aria-label/title — searching every section together. See
  docs/quick-entry.md.

## Review
Red-flag card carries real danger colour with larger checkboxes.
Each suggested diagnosis is its own card with a relative meter bar
(exp(rank/3) share vs the leader — order only, no invented
percentages), can't-miss in danger tint, Supports/Against and
Read/Rx/Calculator actions unified as pills.

## Screens
Today: calmer hero, proportional stats, compact notices. Empty
Cases/Log states are centred cards with a clear next action.
Settings (3.10.7): organised groups with coloured icons and a
one-line description each — Appearance and language, Case form,
Your data (backup/restore/handover/safety copies), Security,
About, and the Danger zone separated last. Every control kept its
handler and saved value; language buttons show ✓ on the active
choice. Draft timestamps are
bidi-isolated so they read correctly inside Arabic. Motion is a
uniform 180ms, disabled under prefers-reduced-motion.

## 3.10.7 — colour as wayfinding (best of both)
Nasser: the redesign is beautiful and smooth, but stripping the
colours removed what distinguished one thing from another and gave
the app life. Layout, calm and chip semantics stay; colour returns
as a distinguishing signal only, from one token set (`--c-*`,
light + dark + auto, contrast asserted in test/colors-settings.js):
History violet (identity), Examination green, Red flags red,
Plan sky, DDx indigo, Diagnosis amber, Past history terracotta,
Family pink, Labs olive, Imaging slate, Vitals purple, Chief
complaint teal, Patient amber-brown, Follow-up/tasks olive-amber,
Notes warm grey, Learning rose, Library plum, Calculators cyan.
Each section card reads its colour from `--sec`: side border,
heading + dot, count badge, group chips, segmented control and
focus ring, over a 6% tint — never a full coloured background.
Steps, bottom-nav icons/active tab, library tile edges, DDx meter,
Smart-entry group headings and Settings group icons carry the same
colours. Positive chips stay filled violet ✓, negative grey-blue
✕, red stays reserved for red flags / can't-miss / danger.

## 3.10.8 — button names, reversible language, folded Settings
- Top-button names blanked at 400–639px: a legacy global
  `@media(min-width:400px)` rule hid `.lbl-short` while the stepbar
  rule hid `.lbl-long` until 640px, so both labels vanished (Nasser's
  screenshot; live check confirmed at 500px, long Arabic label also
  clipped when wide). Fix at the root: one short label per button,
  always — Smart entry / Calcs / Notes / Summary / Full
  (الإدخال الذكي / الحاسبات / ملاحظات / الملخص / الكامل) — no
  short/long pair, no display rules that can hide a name, calc icon
  hidden under 480px so the name fits. «المهام والملاحظات / Tasks &
  Notes» shortened to «ملاحظات / Notes» (button, sheet title, tour)
  at Nasser's request; full names stay in aria-label/title where
  they add meaning (Calculators, Full form).
- Language switching is reversible: applyI18n remembers each
  translated text node / placeholder / aria-label / title's English
  original in a WeakMap and restores it when switching back. Before,
  it returned early in English and relied on five renderers, leaving
  static chrome (bottom nav, header, sheets) stuck in Arabic.
  Medical content, questions, DDx and summary remain untranslated.
- Settings groups (all six) are collapsed by default on entering
  Settings: native details/summary with coloured icon, name,
  description and rotating chevron visible while folded. Open state
  survives internal re-renders (language/theme) and resets when
  arriving at Settings. Every control unchanged.
- Smart-entry duration now reflects in the complaint duration field
  and unit segment: syncDur() updates #dnnum and the unit buttons,
  not only a #dnrange slider that is no longer rendered (it returned
  early without it, leaving "0 Days" on screen while the draft and
  summary already held 2 hours).
- Regression test test/i18n-lang-switch.js: label cascade at
  320/360/390/402/430/500/640/768/960/1200px, en→ar→en twice over
  nav/top buttons/headings/aria/placeholder/brand/dir, duration
  reflection, folded Settings groups.
