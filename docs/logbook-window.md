# The logbook window

Version 2.16.153. Rebuilt from the sheet that carried a progress bar, an Edit
button and two arrows under every requirement, plus the Add form and the paste
box in the middle of the list.

## What was wrong

The sheet was one long page doing two jobs at once: reading progress and
changing the list. Every row carried three permanent controls (Edit, up, down),
a bar under it, and its own card, so twelve requirements filled more than three
screens and the controls repeated 36 times. The Add form sat after the list, so
adding one requirement meant scrolling past all of them. Editing replaced a row
in place and pushed everything below it. Delete lived as a red chip beside the
filters. Three counting systems competed at the top: "0 / 12 requirements done",
"Counted cases: 0 of 25 needed", and a per-row "0/2".

## The model now

Reading and changing are separate screens inside the same sheet.

1. **The list** is for reading. A ring and one line give the logbook's state,
   one row per requirement gives its own: title, and n/t. Nothing else. A row
   opens; it does not carry controls.
2. **The requirement** is a page of its own: what it counts, how many are
   counted, which cases are counted, which are linked but not counted and why,
   and then the three things you might change (edit, move, delete) at the end
   where a destructive action belongs.
3. **Adding** is one composer with two modes: one at a time, or paste a list.
   The paste box reads both plain lines and spreadsheet rows, so the old CSV
   import and the old paste box are the same box. It stays open after an add so
   a run of requirements is one screen, not one round trip per item.
4. **Managing** (rename, dates, sign-off, print, hand over, archive, delete) is
   a list behind one quiet link at the bottom, not seven chips above the
   requirements.

## Counters, once

- The logbook's number is requirements done over requirements, in the ring.
- The cases number is one muted line under it ("7 of 26 cases counted").
- A row's number is that requirement alone, n of target, never the logbook's.
- Over-counting is said in words in the requirement page ("3 cases counted, 1
  more than the target"), not as a clamped bar.

## Data

Unchanged. `LB.logbooks`, `LB.reqs` and `c.lbk` keep their shapes, so existing
storage, backups, restores, the handover link, print, the case page and the Log
tab all read the same data. Nothing is migrated and nothing is dropped. The
requirement page gains one action that did not exist: adding a case to a
requirement directly, which writes `{l, r}` exactly as the case form does.

## Paths

- Log tab card shows the next requirement to finish, so the list is a way in.
- Case form, My part: the same logbook picker, with the requirement's note
  clamped to two lines so it reads as a description of the row and never as
  items under it.
- Back from a requirement returns the list to the scroll it was at.
- Escape goes back one screen, then closes the sheet.

## Found while rebuilding

`lbPrint` threw on every logbook: a string was followed by a parenthesised
expression with no `+` between them, so "Print / PDF" produced a TypeError and
no print view. Fixed in the same commit.

## Add cases (2.16.154)

The picker had one way in, a date range, and said "No cases to add" whenever
that range or the already-counted filter left nothing, which reads as if the
cases were gone. It now opens on every case the logbook does not already hold,
with one search box that takes a case code (B12, E105), a complaint or a
diagnosis, and dates that apply as you set them instead of behind a button.
Ticks survive searching away and back, the button says how many are selected,
and each empty state says which one it is: no cases at all, everything already
counted here, or nothing matching what you typed, with one tap to clear it.

## Printing (2.16.155)

Every print page (logbook, case note, case logbook, handover) called
`window.print()` from a 50 ms timer. iOS Safari only opens the print dialog for
a call made inside the tap, so on a phone the button did nothing, and the class
that hides the app was dropped 500 ms later, before the preview had drawn. The
dialog now opens synchronously inside the tap, the print page stays up until
`afterprint`, and the app returns if that event never comes.

The installed app (home-screen, `display: standalone`) cannot open the print
dialog on iOS at all, so the logbook sheet also offers "Save a printable copy":
the same page as a self-contained `.html` file that prints from any browser.
The same file is saved automatically when `window.print` is missing or throws.

## Sub-requirements (2.16.156)

A requirement can hold other requirements. A case counted in a child rolls up:
the parent's number is the sum of what is counted in its children plus any case
tied straight to the parent, so one DT case reads DT 1/2 and Trauma 1/5. The
parent's target is the sum of its children's; adding a child lifts the parent to
fit, and when the two disagree the parent's page offers one tap to set it to the
sum. A heading with children is a heading, not a countable row: the logbook
progress counts the leaves, and a case can still be tied to the heading itself.
Nesting is opt-in. A requirement with no children is exactly what it was:
same row, same target, same counting, and the flat list renders unchanged.
Children can be moved back to the top level, and deleting a heading moves its
children up rather than deleting them. The print page and the handover file
carry the nesting.
