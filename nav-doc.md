# Navigation and saving: one model

One page, plain language. This is what the app does now; the code follows it.

## The four states of the case form

| State | What it means | Where it lives |
| --- | --- | --- |
| **Empty** | The form is blank. Nothing has been typed. | Nowhere. No draft is stored. |
| **New and unsaved** | A case is being typed that has never been saved. | The form on screen, plus `wardlog.draft`. |
| **Editing a saved case** | A saved case was opened with Edit. The saved case does not change until Save. | The form on screen, plus `wardlog.draft` (with the case's id). |
| **Parked draft** | The form's text, written to the phone while he is somewhere else. | `wardlog.draft` (the live one) or `wardlog.draftHist` (up to four older ones). |

There is one word for all of it: **Draft**. There is no "unsaved case" and no "earlier unsaved case".
The notice is the same card every time: `Draft` + when it was started or last edited + `Open` + `Discard`.
It appears only when the draft is not the thing on screen.

## Where every piece of data lives

| Key | Holds |
| --- | --- |
| `wardlog.v1` | The saved cases. The only place a saved case exists. |
| `wardlog.draft` | The one live draft: `{t, draft}`. |
| `wardlog.draftHist` | Up to four parked drafts, newest first. Same word in the UI. |
| `wardlog.trash` | Recently deleted cases (30 days, up to 50). |
| `wardlog.meta`, `wardlog.mode`, `wardlog.lock`, theme keys | Settings. |
| IndexedDB `wardlog-safe` | Automatic safety copies of the saved list. Not drafts, not a backup file. |

## What creates each state

- **Empty**: first open, or after Save, or after Cancel, or after the draft was discarded.
- **New and unsaved**: typing in an empty form. The first keystroke starts it; nothing is written until the app parks it.
- **Editing a saved case**: the case page → Edit. The form is filled from the saved case; the saved case stays untouched.
- **Parked draft**: leaving the form (another tab, New, the library), a reload, the app going to the background, or a second New.

## Navigation, and what every exit does

| Exit | What happens |
| --- | --- |
| **Tab switch away from the form** | The draft is written to the phone first, then the tab changes. Coming back to New shows the same text. |
| **New (tab bar)** | If the form is empty or already showing the draft: just opens the form. If the form has text: that text is parked first, the form starts blank, and the one notice offers `Open` / `Discard`. No dialog. |
| **Start a new case (Today, empty list)** | The same as New with text: park first, then a blank form. |
| **Library round trip** | The draft is parked before the library opens. Back to the case returns to the form with the text and the scroll position. |
| **Back from a monograph** | Returns to the exact place it was opened from: the form with its scroll, or the library view and scroll, and reopens the sheet he was in. It never goes through the tab bar and never raises a dialog. |
| **Reload / app reopened** | The stored draft is put back into the form, and the notice says `Draft · Not saved · Started …` until it is saved or discarded. |
| **Second tab** | Both tabs write the same saved list. A save in one tab updates the other's list and count. The draft is one slot: the last tab to write it wins, and the notice shows that a draft exists. |
| **Storage failure** | The case is not saved, nothing in the list changes, the text stays in the form, and the notice says so. It offers `Export this case`, which writes the open case's own text to a file, saved or not. It never says a draft was kept unless the draft write actually succeeded. |
| **Cancel (editing a saved case)** | The edits are dropped, the saved case is untouched, no draft is left behind, and he lands back on the case page he came from. No dialog: Cancel is the safe choice, so it does not ask. |
| **Save** | The list is written first. Only if that write succeeds does it say `Saved` / `Changes saved`, clear the draft and move on (new case: the case page; edit: the case page of that case). |

## The rules he gave, and where they are enforced

- **One draft, one word, one notice.** `draftNotice()` in `index.html`; the words "Unsaved case" and "Earlier unsaved case" are gone.
- **Back returns to the place he came from, at the same scroll.** `rxl.back` records tab, view, sheet and scroll; `setTab(t,{y,keepY})` restores them. `tabScroll` remembers each tab.
- **Cancel leaves everything unchanged.** `cancelEdit()` clears only the form, never the saved case, and returns to the case page.
- **Nothing is cleared before it is parked.** `setTab` writes the draft before it changes tabs; New parks before it blanks.
- **Nothing says saved unless it was written.** `persist()` returns the result of the write; `saveCase` only reports success when it is true, and the failure notice only promises what actually happened.

## The app lock

- The PIN is never stored. Only a salted SHA-256 hash is kept in `wardlog.lock` (`{on:true,h:"s…"}`). An old plain-text PIN is converted the first time the app opens and the plain text is removed.
- Unlock hashes what he types and compares.
- **Forgot PIN → Wipe and start over** removes only this app's own keys (`wardlog.*`, `yl.inst`) and deletes this app's safety-copy database (`wardlog-safe`), then reloads. It never calls `localStorage.clear()`, so other pages on the same site keep their data. The dialog says exactly that: every case and the safety copies go, nothing else on the site is touched.
