# `sideEffects` conformance test cases

Each Markdown file contains one self-contained fixture for the [field specification](../package-side-effects-spec.md). The groups cover [declarations](./declarations/), [path matching](./patterns/), and [module evaluation](./evaluation/).

## File format

Under **Files**, each fenced block starts with `js` or `json` followed by its relative file path. Write the files into an empty directory. Use `app.mjs` as the application entry, resolve its imports normally, and honor package declarations. Each test uses synchronous ESM and writes to stdout with `console.log`.

Under **Expected output**, `esm` gives the exact stdout lines from running the entry directly. A bundle must produce those lines in order or one of the complete alternatives in `alsoAllowed`. For example, `{"esm": ["init", "app"], "alsoAllowed": [["app"]]}` allows a bundler to skip initialization. Some cases intentionally log from skippable files to make that choice observable. All runs must exit successfully. A passing result checks observable behavior; it does not establish that a tool performed a particular optimization.

## Validate

Run `pnpm install --frozen-lockfile` and `pnpm test`. Vitest runs each case with Node.js and then bundles it with Rolldown. Other bundlers can reuse the same files and output expectations.
