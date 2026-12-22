# Agent Guide: MagicCycle

## Project

MagicCycle is a Google Apps Script (GAS) assignment manager. The GAS server is in `server.js`; the dialog UI is built from `site.html`, `site.js.html`, and `site.css.html`. Shared JSDoc types live in `types.js`.

Primary runtime:
- GAS V8, America/New_York timezone (`appsscript.json`)
- Apps Script HTML templates for `site.html`
- clasp for deployment
- JSDoc plus `tsc --project jsconfig.json` for JavaScript checking

## Source Layout

- `server.js`: GAS server functions, spreadsheet access, data assembly, and HTML include helpers.
- `site.html`: HTML template, loading shell, and UI `<template>`.
- `site.js.html`: browser UI, state, drag/drop, and save-payload preparation.
- `site.css.html`: UI styles. Keep GAS source filename as `site.css.html`; do not add a renamed duplicate for GAS.
- `types.js`: shared JSDoc typedefs.
- `jsconfig.json`: JavaScript checking configuration.
- `.clasp.json`: deployment script ID and root directory.
- `.githooks/pre-push`: runs `clasp push` before Git push.
- `scripts/setup-git-hooks.sh`: enables tracked hooks.

## Working Rules

- Preserve GAS compatibility; browser code must also remain valid for local preview.
- Prefer narrow changes across the responsible UI layers. Update template, JS, CSS, types, and server contract together when a surface changes.
- Keep `@ts-check` and JSDoc accurate. Shared types belong in `types.js`.
- GAS HTML filenames use the Apps Script convention `site.js.html` and `site.css.html`. GAS includes resolve logical names such as `site.js` and `site.css`.
- `importJS("site.js")` and `importCSS("site.css")` depend on `importFile()` and the matching GAS HTML files.
- Keep GAS template expressions out of ordinary HTML comments or script text unless intentionally guarded.
- The Save action is frontend-only until a server save endpoint is implemented. Do not call or imply a GAS save endpoint unless it exists.
- Drag/drop state belongs in frontend state. Clear and save actions should prepare or change that state explicitly.
- Selected weekday should drive pools, person holdings, people unassigned counts, and recent assignments consistently.
- Responsive layout: prefer `em`, `vh`, and `vw` for viewport-sensitive dimensions and spacing; avoid fixed pixel sizes unless an invariant requires them.

## Validation

No usable test suite is configured; `npm test` is a placeholder.

Run:

```bash
npx tsc -p jsconfig.json --pretty false
cp site.js.html /tmp/magiccycle-site.js
node --check /tmp/magiccycle-site.js
git diff --check
```

`tsc` may not check `.js.html` directly. The copied `.js` syntax check covers `site.js.html`; project `tsc` covers normal JS and configured project sources.

Before deployment:

```bash
clasp push
```

The repository pre-push hook runs clasp push. Confirm clasp credentials and target script before pushing.

## Local Preview

Static servers may rewrite or MIME-classify `*.html`, including `site.css.html`. Do not solve this by adding/committing renamed CSS copies. The false-GAS block may fetch CSS text and insert a style element for local preview.

Browser preview should be checked for:
- HTTP/network errors
- template expressions left unprocessed
- GAS APIs unavailable locally
- CSS response type and whether styles are parsed
- console and unhandled promise errors

## Git and Hooks

Hooks are not copied by normal Git clone unless configured:

```bash
npm run setup-git-hooks
```

The hook path is `.githooks`. Pre-push deployment can modify the Apps Script project and should not be assumed to be safe in shared/unconfigured environments.

## Scope and Safety

- Never overwrite user changes in dirty files. Inspect diff/status first.
- Do not delete or rewrite snapshots without an explicit request.
- Do not commit secrets, clasp credentials, or `.clasprc.json`.
- Do not claim GAS deployment, browser visual correctness, or save behavior was verified unless actually tested.
