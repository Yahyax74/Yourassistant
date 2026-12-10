# Safe local preview

Copy this file to `docs/preview.md` in the repo. It changes no deployment
settings: `main` stays production, previews run only on your machine.

## Why a separate port matters

Cases live in browser storage (`localStorage`, key `wardlog.v1`), which is
scoped by **origin = scheme + host + port**. The production site and a
local preview on a different port therefore have completely separate
storage — preview cases can never touch real cases, and the preview's
service worker is scoped to its own origin too. Two rules follow:

- **Never preview on the production origin** (same host+port as the live
  site), and never paste test data into the live site's storage.
- Avoid opening `index.html` as a `file://` page for testing storage:
  file-origin storage behaviour varies by browser and is not isolated
  the same way. Always use the local server below.

## Run a preview

From the repo root, on the branch you want to test (e.g. `v3`):

```sh
python3 -m http.server 8765 --bind 127.0.0.1
# then open http://127.0.0.1:8765/
```

No Python? Any static server works, e.g. `npx serve -l 8765 .`
Keep the port **8765** (or any fixed non-production port) so preview data
persists between sessions in its own sandbox. Use a private/incognito
window if you want a throwaway sandbox instead.

First load registers the service worker for this origin; after pulling
new code, hard-reload (Ctrl/Cmd+Shift+R). If the preview ever looks
stale, DevTools → Application → Service Workers → Unregister, then reload.
This affects only the preview origin.

## Seed synthetic cases (optional)

Never seed with real patient data. A small synthetic set ships with the
specs (`seed-cases.json`: mechanism-entry, routed, Burn, legacy Burns,
under-16 cases). To load it into the **preview origin only**:

1. Open the preview, open DevTools → Console.
2. Paste:

```js
fetch("seed-cases.json").then(r=>r.text()).then(t=>{
  localStorage.setItem("wardlog.v1", t); location.reload();});
```

(Serve the seed file next to `index.html` in your preview checkout, or
paste the JSON directly as the second argument.) This **replaces** all
preview cases — that is the point of the sandbox. To wipe the sandbox:
DevTools → Application → Storage → Clear site data (preview origin only).

## Checklist before merging a previewed branch

- [ ] Preview origin is `127.0.0.1:8765` (not production, not `file://`)
- [ ] Seeded legacy cases open, display, edit and re-save without loss
- [ ] `node test/compat-gate.js` and `node test/compat-fixtures.js` pass
- [ ] No changes to deployment/`main` settings were needed to preview
