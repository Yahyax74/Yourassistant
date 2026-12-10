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

## 3.10.9 — brand flicker, button overlap, stuck-language texts, full sweep
- Arabic brand flickered سجل ك/سجلك: applyI18n rewrote
  `سجل<span class="lg">ك</span>` into #brandname on every call, the
  split span broke Arabic letter joining, and each rewrite was a
  childList mutation that re-triggered i18nWatch after 30ms — an
  endless write/observe loop. Fix: Arabic brand is one text node
  «سجلك» (gradient colour via .brand-ar background-clip, no span),
  written only on actual language change; dir/lang/title likewise
  write-on-change only; applyI18n is re-entrancy-guarded; the
  observer ignores brand-only mutations; the translation walker
  skips #brandname. English YourLog unchanged and equally stable.
- Five top buttons at 500px Arabic: left edge of «الحاسبات» was
  covered/clipped behind Smart entry (calc icon + label too wide,
  strong smart-entry shadow). Calc icon now hidden under 640px,
  shadow softened, narrow widths (<=380px) use 10.5px/gap 3 so
  Summary/الحاسبات fit at 320px. Geometry regression in
  test/qa-3.10.9.js at 320/360/390/402/430/500/640/768px, both
  languages: sequential rects, no overlap, every label fits.
- Structural texts stuck in the wrong language: «1 open case»
  (dynamic pattern added; updateCount writes only on change and
  re-applies i18n), sort <option>s (walker no longer skips OPTION;
  dict-only matches), Coach/Full form structural chips (chip skip
  now exempts data-xact=setmode; medical chips still untouched),
  PIN help strings, what's-new hint pattern, plus a dictionary
  sweep of structural labels. Medical content stays untranslated.
- Periodic writers guarded to write-on-change: wlAriaSync
  aria-pressed, fabNoCover positioning styles, updateCount.
- Sweep: all six tabs, six coach steps, full form, sheets
  (Smart entry/Notes/Summary/calculators/library/tour), folded
  Settings, language round-trip x2, light/dark tokens, dead-button
  hooks, console-error-free script parsing — via the full gate
  suite plus test/qa-3.10.9.js (131 checks incl. zero DOM writes
  after settling in both languages).

## 3.10.10 — compact chrome (content area back)
- Nasser: the middle content felt small because of the bottom menus,
  the top buttons and the app logo. The step title repeated four
  times (header, "Step 3 of 6", progress segments, step names,
  instruction, card title).
- Header is now one slim line (40px, 34px while scrolled): smaller
  brand + version + tour button + compact step title ("3 of 6 ·
  History", in the header via #hdrstep, write-on-change, cleared
  outside case entry). Step names no longer render under the
  progress segments; segments stay tappable with the full name in
  aria-label/title, 16px hit height over a 5px visual bar.
- Step instruction shows once per step ever (wardlog.stepnotes),
  stays for that visit, never takes permanent height again.
- Five top buttons: full names in one row at 40px at the top of a
  step; scrolling down shrinks them to coloured pills only (26px,
  names hidden, each keeping its colour — Smart entry violet,
  Calcs cyan, Notes amber, Summary indigo, Full warm grey), still
  tappable with full aria-labels and a ~44px hit area; scrolling
  up or reaching the top restores the names. Hysteresis + one
  class toggle write-on-change (no periodic DOM writes), smooth
  transition, prefers-reduced-motion honoured.
- Bottom during case entry: main nav is icons-only (44px), action
  bar slimmer and lower. Draft autosave is real (queueDraft ->
  SAFE.saveDraft 1.2s after input/click/change, plus pagehide), so
  "Save now" became a small "Draft saved ✓ / مسودة محفوظة ✓"
  indicator; tapping it still saves the case immediately.
- Chrome heights at 402x874 (CSS-derived): top 214 -> 114px full
  (94px mini), bottom 130 -> 106px; ~124px reclaimed for content
  at rest, ~144px while scrolling.
- Regression test test/compact-3.10.10.js (157 checks): scroll
  state machine run for real with write counting, note-once,
  geometry at 320-768px both languages, dark tokens, heights.

## 3.10.11 — header line hides on scroll; nav truly icons-only
- Nasser (screenshot, scrolling): «السطر اللي فوق فيه اسم التطبيق
  و 3 of 6 شايفه مفروض كمان يختفي وقت التمرير» and «والقائمة اللي
  تحت تصغر جدا وتبقى شعاراتها بدون كلام».
- Same tbmini state now also slides the whole header line away
  (brand + tour + step title, transform/opacity/visibility, flow
  height kept so nothing jumps) and collapses the step instruction;
  the stepbar rises to the safe-area top so the coloured pills are
  fully visible, never clipped under the header. Scroll up/top
  restores everything. Note collapse is compensated by stepbar
  margin-bottom via --noteh, so content does not jump.
- Bottom nav during case entry is now actually icons-only and tiny:
  38px, 19px icons, no words in either language, active tab coloured,
  full names in aria-label/title. Root cause it was not before: the
  c3skin layer's nav height:66px / button font-size:9px !important
  silently beat the plain 3.10.10 body.incase rules — his screenshot
  still showed Today/New/Cases/Log/Library/Settings. Fixed with
  !important + body.incase specificity after that layer; action bar
  lowered to bottom:50px.
- Draft indicator truthfulness (browser check): it only appeared on
  coach steps 1-5 with cc/dx/tag, and the home banner said a bare
  "Not saved" although the draft autosaves. Now the indicator shows
  on every coach step and in full form whenever the draft is
  meaningful, its text follows the real autosave state
  (Saving draft… / Draft saved ✓ / Draft not saved, danger styling
  on failure, write-on-change), and the banner reads "Draft saved
  automatically — case not saved yet."
- Scrolling chrome: top visual 94px -> 62px (+~23px instruction when
  present), bottom 106px -> 94px, nav itself 66px -> 38px.
- Regression test test/compact-3.10.11.js (64 checks): header/note
  hide+return, cascade order vs c3skin, nav geometry 320-768px,
  draft state machine run for real, zero steady-state DOM writes.

## 3.10.12 — action bar sits on the nav, smaller buttons
- Nasser (screenshot, 3.10.11 scrolling): «Back next والازرار هذي
  بعيد عن القائمة اللي بالاسفل ومفروض حجمها اصغر» — the Back /
  Draft saved / Save case bar floated far above the bottom nav with
  content showing in the gap, buttons big.
- Root cause: an older layer set .actionbar bottom:94px !important
  (sized for the old 66px nav), silently beating the plain
  bottom:50px rule from 3.10.11, so the bar sat ~50px above the
  38px nav. Same cascade trap as the nav labels in 3.10.11.
- Fix: one shared var set (:root --navh:38px; --navoff:6px;
  --actgap:7px; --acth:40px) drives nav height/offset, action-bar
  bottom (navoff+navh+actgap+safe-area, !important, padding 0),
  button height and content clearance (main padding-bottom =
  navoff+navh+actgap+acth+14px+safe-area = 105px+safe), so the bar
  can never drift from the nav again when either height changes.
- Buttons 44px -> 40px, padding 8px 12px, font 13.5px (draft
  indicator 11.5px); Next/Save case stays filled violet, Back clear,
  draft indicator tappable to save the case.
- Regression test test/compact-3.10.12.js: cascade order vs the
  94px layer, gap 7px constant and geometry at 320-768px, content
  clearance, no periodic writers.

## 3.10.14 — DDx pick chips swipe; smaller diagnosis cards
- Nasser (screenshot, Review): «Ddx يبي لها نطبق قاعدة التمرير هي
  كمان», then «ما يخفى ال do not miss لكن هل ممكن نصغر شوي
  المربعات؟ حاسها كبيره مره».
- "Or pick your own (up to three)" chips now use the same .blk
  swipe rule as question options: 2 rows (3 when >9), sideways
  swipe inside the same space, edge fade + chevron cue, wrap when
  few. Picks stay visible in an always-shown summary above the
  strip with their 1/2/3 order; strip scroll position survives
  re-render, and cpStrips reveals an off-screen selected chip by
  physical rects (RTL-safe).
- Suggested and DO NOT MISS cards are never hidden in a sideways
  strip; they are smaller instead: padding 13/14->8/10, margin
  10->7, name 15.5->14px, meter 5->4px with tighter margins,
  Supports/Against 12px, Read/Rx/calculator buttons 42->34px.
  Typical card ~110px -> ~81px. Red cant-miss border/pill kept.
- Regression test test/ddx-scroll-3.10.14.js (33 checks) +
  strip-fade extended.
- Ask next moved to the top of DDx (Nasser: it was buried under
  DO NOT MISS): order is now Ask next, DO NOT MISS in plain sight,
  suggested diagnoses, then own picks. Yes/No still updates DDx
  and the next question as before.
- 3.10.15 (Nasser): Undo inside the Ask next card only (step-by-step
  stack of Ask-next answers, resets per case, disabled when empty;
  never touches chips/picks/plan/Smart entry). DDx order now: Ask
  next, 3 most likely (critical marked in place, never repeated),
  DO NOT MISS in full view, own picks. Tour steps navigate to their
  coach step / settings group and spotlight the described element;
  short-tour Arabic uses Arabic tab names; What's new current entry
  and the draft indicator follow the UI language.
  test/asknext-undo-3.10.15.js (45 checks).
- 3.10.16 (Nasser): Skip inside the Ask next card («زر skip بعد ضيفه»)
  and clean button shapes with no emoji/symbol («اللي حطيته شكله
  خايس» — the ↩ is gone everywhere). Skip records no answer and the
  skipped question is not offered again in that case; Undo steps back
  over skips and answers alike; with no question left Skip is
  disabled and Undo remains. Buttons are text only in one row: Yes
  filled accent, No outlined, Skip/Undo lighter ghost text at the far
  side, 40px touch height, narrower padding under 380px, dark/auto
  contrast kept. Tour DDx step + bilingual What's new updated.
  test/asknext-skip-3.10.16.js (35 checks).
  Also (Nasser, same round): "Not asked or examined yet" starts
  folded — coachApply no longer force-opens the gaps section, the
  title badge shows the history+exam gap count (secBadge "gaps"),
  tap title to open/fold; content and order unchanged. It appears
  once, in Review (step 5) and the Full form. Its Arabic title
  «ما لم يُسأل أو يُفحص بعد» was missing from i18n and is added.
  Diagnosis section moved to the end of Final (Plan, Follow-up,
  Diagnosis) with no functional change. Browser-check fixes:
  "Most likely (n)" now translates with its count; DO NOT MISS shows
  every critical match in full (the +N weaker-critical fold is
  gone); Ask-next candidates include the displayed leaders, not only
  the pool (chest-pain case had leaders but no pool pair, so no card
  appeared), and tour/What's-new wording is conditional; tour DDx
  step spotlights .nqcard (not Pain pattern), settings steps
  spotlight the whole group with the bubble at the bottom and the
  group scrolled to its start.
  Step 6 renamed "Final summary" -> "Management" / «الخطة» (STEPS +
  STEPT, so header title, Next button and progress aria follow; the
  case Summary / «الملخص» name is untouched).
  "Rest negative / الباقي سلبي" removed entirely (Nasser: too many
  problems, no need): buttons in every History/Examination group
  heading, its qin.js handler/function and CSS are gone; chips below
  are fully visible and tappable. Recorded answers unchanged. Tour
  step replaced with chip-colour meaning.
  The Ask next card is renamed "Hmm?" / «همم؟» (title, aria-label,
  tour, What's new; buttons unchanged).
