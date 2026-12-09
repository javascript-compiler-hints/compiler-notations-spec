# `sideEffects` field compatibility table

All three configurations produced an allowed output for each [conformance case](./test-cases/). A tool may retain an evaluation the [draft](./package-side-effects-spec.md) permits it to skip.

| Tool | Version and settings | Evidence |
| --- | --- | --- |
| webpack | 5.99.9, production mode, Node target, minimization disabled | Skipped the [skippable re-export entry](./test-cases/evaluation/skippable-entry.md) and preserved the [listed entry](./test-cases/evaluation/effectful-entry.md). [Documentation](https://webpack.js.org/guides/tree-shaking/#clarifying-tree-shaking-and-sideeffects) |
| esbuild | 0.25.12, bundling for Node, default tree shaking | Evaluated the entry in both re-export cases. Also skipped the [bare import under false](./test-cases/declarations/false.md). [Documentation](https://esbuild.github.io/api/#ignore-annotations) |
| Rolldown | 1.0.3, default tree shaking, ESM output | Exercised by the repository's [Vitest suite](../test/package-side-effects.test.ts). |
