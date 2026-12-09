# `sideEffects` compatibility table

All three configurations passed the [20 conformance cases](./test-cases/). Two bundlers can produce different outputs when the [draft](./package-side-effects-spec.md) permits either keeping or skipping a module.

| Bundler | Configuration | Observed behavior |
| --- | --- | --- |
| webpack 5.99.9 | Production mode, Node target, minimization disabled | Skipped the [unlisted re-exporting entry](./test-cases/evaluation/skippable-entry.md) and preserved the log in the [explicitly listed entry](./test-cases/evaluation/effectful-entry.md). [webpack documentation](https://webpack.js.org/guides/tree-shaking/#clarifying-tree-shaking-and-sideeffects) |
| esbuild 0.25.12 | Bundling for Node, default tree shaking | Kept the entry's log in both re-export cases. Skipped the imported file in the [bare import case with `sideEffects: false`](./test-cases/declarations/false.md). |
| Rolldown 1.0.3 | Default tree shaking, ESM output | The [Vitest suite](../test/package-side-effects.test.ts) runs each bundle and checks its output against the case's expectations. |
