# `sideEffects` conformance cases

Each Markdown file is a self-contained test for the [field specification](../package-side-effects-spec.md). Cases cover [field values](./declarations/), [path matching](./patterns/), and [module evaluation](./evaluation/).

## Reading a case

Under **Files**, each code block gives a file's language, relative path, and contents. Write the files into an empty directory and use `app.mjs` as the entry.

Under **Expected output**, each string represents one line of stdout. For example, `{"esm": ["init", "app"], "alsoAllowed": [["app"]]}` means:

- Running the entry directly with Node.js must print `init` followed by `app`.
- Running a bundle may print the same two lines or just `app` if the bundler skipped initialization.

Some cases deliberately log from a file declared side-effect-free so that either choice is observable. Each run must exit successfully and match one complete sequence in order. When `alsoAllowed` is omitted, only the `esm` sequence is valid.

## Running the cases

Run `pnpm install --frozen-lockfile` and `pnpm test`. Vitest runs each entry with Node.js, then builds it with Rolldown and runs the bundle. Other bundlers can reuse the same files and expectations.
