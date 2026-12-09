# `sideEffects` conformance test cases

Each Markdown file contains one self-contained fixture for the [field specification](../package-side-effects-spec.md). The groups cover [declarations](./declarations/), [path matching](./patterns/), and [module evaluation](./evaluation/).

## File format

Under **Files**, each fenced block starts with `js` or `json` followed by its relative file path. Write the files into an empty directory. Use `app.mjs` as the application entry, resolve its imports normally, and honor package declarations. Each test uses synchronous ESM and writes to stdout with `console.log`.

Under **Allowed output**, the JSON array lists all permitted stdout traces. Each trace is an ordered array of lines. For example, `[["app"], ["init", "app"]]` permits either trace in its entirety. An empty inner array denotes no output. Each run must finish successfully.

Some fixtures deliberately put a log in a module declared skippable so that a test can observe an optional optimization. A tool can retain that log. A required log must appear in every allowed trace. An implementation can also use these fixtures to test its optimization choices under a specific configuration.

## Validate

Run `pnpm install --frozen-lockfile` and `pnpm test`. Vitest discovers each case, checks ordinary ESM execution with Node.js, then bundles the same entry and checks the result against the same allowed outputs. Other bundlers can consume the files and outputs without depending on the test runner.
