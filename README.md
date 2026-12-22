# MagicCycle

MagicCycle is a Google Apps Script assignment manager for a spreadsheet-backed pickup and delivery workflow.

## Source

- `server.js`: GAS data access and HTML includes.
- `site.html`: HTML template and UI shell.
- `site.js.html`: browser state and drag/drop UI.
- `site.css.html`: browser styles.
- `types.js`: shared JSDoc types.

The Apps Script project is configured in `appsscript.json` and deployed with clasp.

## Local Checks

```bash
npm run setup-git-hooks
npx tsc -p jsconfig.json --pretty false
cp site.js.html /tmp/magiccycle-site.js
node --check /tmp/magiccycle-site.js
git diff --check
```

`npm test` is currently a placeholder.

## GAS Deployment

```bash
clasp push
```

Confirm the target and clasp credentials before pushing. The pre-push Git hook runs clasp push for configured repositories.

## Preview

Static preview servers may rewrite or MIME-classify `*.html` files. Keep GAS source filenames unchanged; do not add renamed CSS copies for local preview.
