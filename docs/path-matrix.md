# Path matrix: what happens on every way in and out of a case

Written for the navigation-and-saving work (2.16.135–2.16.138). Each row is one thing he can do, what the app does, and what is in storage afterwards. "Draft" means `wardlog.draft` (the case in the form) and the kept list `wardlog.draftHist`; "cases" means `wardlog.v1`.

Screenshots are 360×800 in `docs/shots/`, taken by the harness in `test/` (puppeteer against the built `index.html`).

| # | Path | What he does | What happens | What is stored after |
|---|------|--------------|--------------|----------------------|
| 1 | New on an empty app | Taps New | Blank form opens. No notice, no dialog. | Nothing. An untouched form is never stored. |
| 2 | Untouched form, leaves | Opens New, writes nothing, goes to Library and back, reloads | No Draft notice at any point; the form is blank again after reload. | Nothing. |
| 3 | One character typed | Types in any field, waits a second | The form is the draft. Nothing is announced while it is on screen. | `wardlog.draft` holds the case and its start time. |
| 4 | Park on tab switch | Writes text, taps Library | The draft is written before the tab changes, then Library opens. One Draft card appears with Open and Discard. Each tab remembers its own scroll. | `wardlog.draft` (plus the parked copy in `wardlog.draftHist` if the form was replaced). |
| 5 | New on a filled form | Has text in the form, taps New | The text is parked first, then a blank form opens. No dialog. One Draft card says "Kept" with Open. | Previous text in `wardlog.draftHist` (max 4); `wardlog.draft` now the new blank form. |
| 6 | Open a kept draft | Taps Open on the Draft card, or Open in Settings > Drafts | The text comes back into the form and the card goes away. | The kept entry is moved back to `wardlog.draft`. |
| 7 | Reload with a draft | Reloads the page | The form comes back with the text and one Draft card ("Not saved. Started …"). | Unchanged: `wardlog.draft` read back on boot. |
| 8 | Library round trip | Writes text, opens Library, taps Back | Returns to the form at the same scroll with the text intact. No dialog at any point. | Unchanged. |
| 9 | Back from a monograph | Opens a monograph from Library, taps its back arrow | Returns to Library at the scroll he left, not to the New form. | Unchanged. |
| 10 | Save a new case | Fills the form, taps Save | The case is written, then the case page opens with "Case saved". The draft is cleared and no Draft card remains. | New entry in `wardlog.v1`; `wardlog.draft` removed. |
| 11 | Edit a saved case, then Cancel | Opens a case, edits, taps Cancel | Nothing about the case changes. The form is emptied, no draft is left behind, and the case page he came from opens. | `wardlog.v1` unchanged; `wardlog.draft` removed. |
| 12 | Edit a saved case, then Save changes | Edits and saves | The case is updated in place and the case page opens. | `wardlog.v1` updated; draft cleared. |
| 13 | Save fails (storage full) | Saves when the device refuses the write | A "Not saved" card says the case was not stored, keeps the text in the form, and offers Export this case (writes the open case's text, including the unsaved one). The saved list is unchanged. | `wardlog.v1` unchanged; the draft is still only in the form (no claim that a draft was written). |
| 14 | Second tab | Opens the app in another tab and saves there | The first tab updates its header and list from the storage event; it does not overwrite the other tab's work. | Written by the tab that saved. |
| 15 | Coach mode | Works through the guided steps | Cancel is in the action bar at every step, with the same meaning as row 11. | As rows 11–12. |
| 16 | Unreadable case list | The stored list cannot be parsed (damaged file) | The app does not show an empty logbook as if that were his data: a red card says the list could not be read. Every write to `wardlog.v1` is refused until he restores a safety copy or confirms with a typed DELETE. | `wardlog.v1` left byte-identical. Confirming copies the damaged text to `wardlog.damaged.<time>` first. |
| 17 | Forgot PIN | Taps "Forgot PIN?" on the lock screen | The dialog is visible over the lock, says the wipe deletes every case and the safety copies, and requires the tap on Wipe. | On Wipe: only `wardlog.*` and `yl.inst` are removed, plus the `wardlog-safe` database. Nothing else on the site is touched. |
| 18 | Settings > Drafts | Opens Settings with a draft | The Drafts card lists each draft with its content line and time, Open and Discard. An empty draft is never listed. | Discard removes that entry from `wardlog.draft` / `wardlog.draftHist`. |
| 19 | Backup | Settings > Export > Backup file (JSON) | The file holds the cases and logbooks, the draft in the form, Recently deleted, and the reading list and reading positions. Settings says so. | No change to the app; the file leaves the phone. |
| 20 | Restore a backup | Settings > Restore from a file | Cases merge (new added, newer replaced, nothing duplicated), the draft comes back into the form if the form is empty, deleted cases merge, and reading keys are filled only where this phone has none. | `wardlog.v1`, `wardlog.draft`, `wardlog.trash`, and the reading keys as described. |
| 22 | Delete all | Types DELETE in the confirmation | Every case moves to Recently deleted, every automatic and pinned safety copy on the phone is cleared, and no copy is made on the way in. No restore banner can appear afterwards. | `wardlog.v1` empty, `wardlog.trash` holds the cases for 30 days, safety copies zero, `wardlog.meta.wipedAt` records when. |
| 23 | Clear drafts | Settings > Drafts > Delete all drafts, twice | The button asks for a second tap in place ("Tap again to delete") and reverts after five seconds; the second tap removes every draft and empties the form. | `wardlog.draft` and `wardlog.draftHist` removed. |
| 24 | Clear safety copies | Settings > Automatic safety copies > Delete all safety copies, twice | Same two-tap action. Every automatic and pinned copy on the phone is deleted, and `wardlog.meta.wipedAt` is set so no older copy can be offered afterwards. | Safety copies zero. |
| 25 | Empty Recently deleted | Settings > Recently deleted > Empty Recently deleted, twice | Same two-tap action; the deleted cases are gone for good. | `wardlog.trash` removed. |
| 21 | Recovery net limits | Reads Settings | Recently deleted says it keeps the last 50 for 30 days; safety copies say up to 12 automatic plus 10 pinned are kept. | Unchanged. |

## Rules these rows enforce

1. One draft, one word, one notice. The word is "Draft"; there is one card, and only when the draft is off screen.
2. A draft exists only when a field carries content he put there. Extra or reordered fields never make an untouched form a draft, and empty drafts already in storage are purged on boot.
3. Nothing is cleared before it is parked: every path out of the form writes first, then navigates.
4. Nothing says saved unless it was written: a failed write says "Not saved" and keeps the text.
5. Back returns to where he came from, at the same scroll; Cancel leaves everything unchanged.
6. No confirmation dialog for safe navigation. Dialogs are kept for destroying text (Discard, Delete, Wipe, and the typed DELETE over an unreadable list).

## Screenshots

| File | Shows |
|------|-------|
| `A-empty-form.png` | New on an empty app: blank form, no notice |
| `B-draft-notice-off-form.png` | One Draft card while the form is off screen |
| `C-after-reload-today.png` | Draft announced after a reload |
| `D-new-parks-draft.png` | New on a filled form: parked, no dialog |
| `E-case-saved.png` | Case page after a real save |
| `F-cancel-case-page.png` | Cancel returns to the case page |
| `H-library.png`, `H-back-from-library.png` | Library round trip, back at the same place |
| `I-save-failed.png` | "Not saved" with Export this case |
| `S2-settings-drafts-card.png` | Settings > Drafts with content line, time, Open, Discard |
| `D1-damaged.png` | Unreadable case list called out |
| `D2-typed-delete.png` | Typed DELETE confirmation |
| `J-lock-settings.png`, `J-locked.png`, `W2-forgot.png` | Lock settings, locked screen, Forgot PIN visible over the lock |

## How this was checked

`test/run.js` (35 checks), `test/empty.js` (11), `test/drafts.js` (8), `test/damaged.js` (6), `test/backup.js` (10), `test/wipe.js` (key scope and hash). All at 360×800. All of them pass. `run.js` also raises a deliberate page error each run and asserts that its error collector caught it, so a broken collector cannot hide a real failure.
