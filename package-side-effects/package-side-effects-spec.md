# The `package.json` `sideEffects` field (draft proposal)

## Overview

A package author can use `sideEffects` to tell a bundler which files must run for their effects when imported, even if none of their exports are used. The field originated in webpack and is also recognized by other bundlers. This draft proposes a common interpretation for statically resolved ECMAScript imports and re-exports. The rules below assume a finite, acyclic graph of synchronous ECMAScript modules, successful resolution and linking, and a tool configured to honor the field. An explicitly selected application entry is an evaluation root even if its owning package declares it skippable. The host supplies module identities and package boundaries; the field does not participate in resolution. See the [webpack guide](https://webpack.js.org/guides/tree-shaking/#mark-the-file-as-side-effect-free) and [esbuild documentation](https://esbuild.github.io/api/#ignore-annotations).

A module has an evaluation side effect when evaluating it has an observable consequence beyond providing its exports. Installing a polyfill, registering a listener, writing a diagnostic, or importing a stylesheet for its effect are examples. A module that only defines and exports a function can be free of evaluation side effects even if calling that function writes to a database.

## Syntax

The field belongs to the package whose files it describes. For example, a library might publish the following declaration:

```json
{
  "sideEffects": ["./dist/register.js", "*.css"]
}
```

| Value | Package author's declaration |
| --- | --- |
| `false` | Every file in this package may be skipped when its evaluation is unnecessary to supply used exports. |
| `true` | Treat every file in this package as potentially having evaluation side effects. |
| Array of patterns | Treat matching files as potentially having evaluation side effects. The author makes the same assertion as `false` for every other file. An empty array therefore has the same effect as `false`. |
| Field omitted | The author supplies no information. A tool may use its own analysis to establish whether evaluation has effects. |

### Matching a file

Take the resolved file path relative to the directory containing its owning package's `package.json`, using `/` between components. For example, a package published with `dist/index.js` matches against `dist/index.js`, regardless of the import specifier or build-time source path. Read only the owning package's declaration. Match each array element independently; any match marks the file as potentially effectful. Array order and duplicate patterns have no effect.

This draft specifies the following portable subset for nonempty patterns. Matching is case-sensitive. Match the whole path for a rooted pattern, or the whole final component for a slashless pattern:

1. A leading `./` anchors the pattern at the package root. A pattern containing a slash is also root-relative. A pattern with neither matches the final component at any depth, including the package root.
2. A literal component matches its characters exactly. Within a component, `*` matches zero or more characters other than `/`. For example, `dist/*init.js` matches `dist/init.js` but misses `dist/lib/init.js`.
3. A whole directory component `**/` matches zero or more complete directories. Thus `./dist/**/init.js` matches both `dist/init.js` and `dist/a/b/init.js`.

Portable patterns use literals drawn from ASCII letters, digits, `.`, `_` and `-`, together with the separators and wildcards above. Exclude empty components, `.` and `..` components after the optional leading `./`, and adjacent stars outside the `**/` form. A single string field, other JSON types, arrays containing non-strings, and patterns outside this grammar are outside the portable profile. Tools may support extensions or issue diagnostics; this draft assigns no matching result to such declarations. See the [path matching cases](./test-cases/patterns/) and [webpack pattern documentation](https://webpack.js.org/guides/tree-shaking/#mark-the-file-as-side-effect-free).

## Semantics

The baseline is ordinary ESM evaluation with the same inputs and build-time constants. A tool may keep that behavior. A tool using the hint may additionally perform the following transformations:

1. **Omit an evaluation.** If an imported file is declared skippable (`false` or unmatched by the array) and no used binding requires evaluating it, a tool may omit its evaluation. This includes a bare import such as `import "./register.js"`. Dependencies reached only by evaluating that file can disappear along with it. This permission relies on the author's assertion, even if the file actually logs, throws, or performs another observable action.
2. **Follow a re-export.** For a named re-export or an unambiguous binding forwarded by `export *`, a tool may supply the used binding directly from its defining module and skip a skippable intermediary when no other use requires evaluating it. The tool must preserve the value, identity, and live updates of every used binding, as well as the observable effects of calling it. The declaration concerns skipping module evaluation as a whole; it supplies no assertion that individual expressions or exported functions are pure.
3. **Preserve remaining evaluations.** After these omissions and redirections, apply ordinary ESM evaluation to the remaining graph. A potentially effectful module reached through a remaining import must preserve its observable effects in evaluation order, once per module identity. Marking a file does not create an import or turn it into an entry. For example, a matched stylesheet may disappear with its only importer; an independent retained import still requires its effect under the host's stylesheet semantics.

A tool may inline modules or remove any code it independently proves unobservable. For example, a development guard fixed to `false` has no observable effect from its body. See the [module evaluation cases](./test-cases/evaluation/).

## Example: a version check in a re-exporting entry

Consider a component library with these published files:

```js
// dist/index.js
export { Watermark } from "./watermark.js";

if (globalThis.__DEV__) {
  console.log("checking React version");
}
```

```js
// dist/watermark.js
export const Watermark = "Watermark";
```

```js
// app.js
import { Watermark } from "example-ui";
console.log(Watermark);
```

Assume `example-ui` resolves to `dist/index.js`, the host sets `globalThis.__DEV__` to `true` **before** evaluating the application, and the tool honors the package declaration. The following are observable outcomes for the same source files.

| `sideEffects` in `example-ui/package.json` | Allowed console output, in order |
| --- | --- |
| `["*.css"]` or `false` | Either `Watermark` alone, or `checking React version` followed by `Watermark`. The author has permitted the entry to be skipped. |
| `["./dist/index.js", "*.css"]` or `true` | `checking React version` followed by `Watermark`. The entry is reached and its diagnostic is observable. |
| Omitted | `checking React version` followed by `Watermark` under ordinary ESM evaluation. With this input, dropping the diagnostic would change observable behavior. |

If the diagnostic is required in development, the declaration must account for the entry that performs it. The first row intentionally demonstrates an inaccurate author declaration. Both outcomes in that row are permitted for a tool consuming the hint; only one meets the library author's intention.

## Compatibility and test cases

See the [compatibility table](./package-side-effects-compatibility.md) for versioned implementation observations and the [conformance cases](./test-cases/) for the fixture format and permitted results.

## Scope for review

CommonJS, dynamic imports, cycles, top-level await, virtual modules, and asset processing need host-specific or additional evaluation rules. This draft also leaves extended glob syntax open. In particular, webpack documents braces and character classes, and Rspack accepts a single string. Reports on these extensions should include the resolved file, declaration, tool version, configuration and observable behavior. [webpack guide](https://webpack.js.org/guides/tree-shaking/#mark-the-file-as-side-effect-free) · [Rspack guide](https://rspack.rs/guide/optimization/tree-shaking#side-effects-analysis)
