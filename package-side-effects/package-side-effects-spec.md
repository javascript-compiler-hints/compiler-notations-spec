# The `package.json` `sideEffects` field (draft)

`sideEffects` tells a bundler when it may skip evaluating an imported file. A file that registers a listener at the top level has an observable effect on import. A file that only exports a function to register the listener can be skipped if the function is unused. The convention originated in webpack. [webpack guide](https://webpack.js.org/guides/tree-shaking/#mark-the-file-as-side-effect-free) · [esbuild documentation](https://esbuild.github.io/api/#ignore-annotations)

This draft covers successfully linked, acyclic graphs of synchronous ECMAScript modules with static imports and re-exports. It assumes the tool honors the field. The host determines file resolution, package boundaries, module identity, and application entry points.

## Declaration

Read the field from the package that owns the resolved file.

| Value | Meaning |
| --- | --- |
| `false` | The author declares every file in this package skippable under the evaluation rules below. |
| `true` | Every file is potentially effectful on import. |
| Array of patterns | A file is potentially effectful if any pattern matches. All other files are skippable. An empty array is equivalent to `false`. |
| Omitted | The author makes no assertion. The tool may analyze the source for effects. |

### Matching a file

Match the resolved file's path relative to its package root, with `/` as the separator. The proposed portable subset uses case-sensitive matching:

- A pattern starting with `./` or containing `/` matches the **entire package-relative path** after removing any leading `./`. A slashless pattern matches the **entire basename** at any depth. For example, `./init.js` selects only the root file, while `init.js` also matches `lib/init.js`.
- Within a component, `*` matches zero or more characters other than `/`. Thus `dist/*init.js` matches `dist/init.js`. A directory component `**/` matches zero or more directories, so `dist/**/init.js` also matches `dist/a/b/init.js`.
- Other portable pattern characters are literal ASCII letters, digits, `.`, `_`, and `-`. After the optional `./` prefix, components must be nonempty and cannot be `.` or `..`. Adjacent stars are defined only in the `**/` form.

Other field types, arrays with non-string elements, and patterns outside this subset have implementation-specific behavior. [Path matching cases](./test-cases/patterns/)

## Evaluation

Start with ordinary ESM evaluation under the same inputs and build-time constants. An explicitly selected application entry remains an evaluation root.

1. **Unused imports.** A tool may skip evaluating a skippable file if its evaluation is unnecessary to supply any used binding. This includes bare imports. Dependencies reached only through the skipped evaluation may also disappear, even if those dependencies are marked effectful.
2. **Re-exports.** A tool may follow a named re-export or an unambiguous `export *` binding directly to its definition, bypassing a skippable intermediary. Used bindings retain their value, identity, and live updates. Calls to exported functions retain their observable effects.
3. **Retained modules.** The field grants permission to skip a whole evaluation. Evaluate each module reached through the remaining graph once per module identity, preserving observable effects in ESM evaluation order. Listing a file does not cause it to be imported. Tools may independently simplify code when doing so preserves observable behavior.

## Example

Suppose an application imports only `Watermark` from a package whose entry contains:

```js
// dist/index.js
export { Watermark } from "./watermark.js";
console.log("checking React version");
```

With `"sideEffects": ["*.css"]`, a bundler may bypass this entry or keep it. If the diagnostic is required, the author can declare `"sideEffects": ["./dist/index.js", "*.css"]`. Importing through the entry must then preserve the diagnostic. Compare the [skippable entry](./test-cases/evaluation/skippable-entry.md) and [effectful entry](./test-cases/evaluation/effectful-entry.md).

See the [compatibility table](./package-side-effects-compatibility.md) for versioned observations and the [test cases](./test-cases/) for executable examples.
