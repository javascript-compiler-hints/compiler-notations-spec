# `sideEffects` field compatibility table

The [conformance cases](./test-cases/) compare the output of running bundled files with the traces allowed by the [draft](./package-side-effects-spec.md). Each implementation below produced an allowed trace for every listed case. These results cover the tested versions and settings.

| Tool | Version and settings | Evidence |
| --- | --- | --- |
| webpack | 5.99.9, production mode, Node target, minimization disabled | Skipped the [skippable re-export entry](./test-cases/evaluation/skippable-entry.md) and preserved the [listed entry](./test-cases/evaluation/effectful-entry.md). [Documentation](https://webpack.js.org/guides/tree-shaking/#clarifying-tree-shaking-and-sideeffects) |
| esbuild | 0.25.12, bundling for Node, default tree shaking | Evaluated the entry in both re-export cases. Also skipped the [bare import under false](./test-cases/declarations/false.md). [Documentation](https://esbuild.github.io/api/#ignore-annotations) |
| Rolldown | 1.0.3, default tree shaking, ESM output | Exercised by the repository's [Vitest suite](../test/package-side-effects.test.ts). |

The skippable re-export entry illustrates why a compatibility report should give the observed behavior and its permitted alternatives. A tool can honor the same declaration while retaining more code.
