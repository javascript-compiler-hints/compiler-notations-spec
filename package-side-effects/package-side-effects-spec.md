# The `package.json` `sideEffects` field (draft)

An application might write `import "./polyfill.js"` to install a missing method on a global object. It uses none of the file's exports, but it still needs the file to run. Installing the method is a **side effect of importing the module**.

Package authors use `sideEffects` to declare which files may have such effects. If an imported file is marked side-effect-free and none of its exports are used, a bundler may skip the file entirely. This convention originated in webpack. [webpack tree shaking guide](https://webpack.js.org/guides/tree-shaking/#clarifying-tree-shaking-and-sideeffects)

## Field values

Read the declaration from the `package.json` of the package that owns the resolved file. Each package describes its own files.

| Value | Meaning |
| --- | --- |
| `false` | The author declares that every file in the package is free of side effects on import. |
| `true` | Any file in the package may have side effects on import. |
| Array of strings, such as `["./dist/polyfill.js", "*.css"]` | A file that matches any pattern may have side effects. All other files are treated as side-effect-free. An empty array is equivalent to `false`. |
| Omitted | The author makes no declaration. A bundler may analyze the source to determine whether importing a file has side effects. |

## Does a re-exporting entry run?

Suppose an application imports only `Watermark` from a component library. The library entry forwards the component from another file and logs a message:

```js
// dist/index.js
export { Watermark } from "./watermark.js";
console.log("checking React version");
```

| Library declaration | Must the message appear? |
| --- | --- |
| `"sideEffects": ["*.css"]` | **No.** The JavaScript entry matches no pattern, so the declaration treats it as side-effect-free. A bundler may get `Watermark` directly from `watermark.js` and skip the log, or it may keep the entry and the log. |
| `"sideEffects": ["./dist/index.js", "*.css"]` | **Yes.** The entry is listed as potentially effectful. Importing `Watermark` through this entry must preserve the log. |

If the library relies on the message, its declaration must account for the file that prints it. Compare the [skippable entry](./test-cases/evaluation/skippable-entry.md) and the [explicitly listed entry](./test-cases/evaluation/effectful-entry.md).

## What must a bundler preserve?

- **Application entries.** An explicitly selected entry still runs, even when the application declares `"sideEffects": false`. [Entry point case](./test-cases/evaluation/application-entry.md)
- **Used exports.** A bundler may bypass a side-effect-free intermediary when it only forwards a used binding through a named re-export or an unambiguous `export *`. The consumer must still receive the same binding, observe updates to its value, and see the effects of calling an exported function. [Live binding case](./test-cases/evaluation/live-binding.md)
- **Effects on remaining import paths.** Suppose an unused component is the only importer of a stylesheet matched by `*.css`. Skipping the component may also remove the stylesheet. If the application imports that stylesheet directly as well, the effect of the direct import must be preserved. [Sole importer case](./test-cases/evaluation/only-importer.md) · [Separate retained import case](./test-cases/evaluation/retained-import.md)

Each module reached through the remaining imports is evaluated once, with observable effects in ESM evaluation order. Listing a file in `sideEffects` does not import it. Bundlers may still apply other optimizations that preserve observable behavior.

## How do patterns match files?

Match the resolved path relative to the package root, using `/` as the separator. The following patterns illustrate the case-sensitive matching rules proposed by this draft.

| Pattern | What it matches |
| --- | --- |
| `./init.js` | A pattern containing `/` matches the whole package-relative path. A leading `./` denotes the package root, so this pattern selects only the root file. |
| `init.js` | A slashless pattern matches the whole filename at any depth, including `init.js` and `lib/init.js`. |
| `dist/*init.js` | Within a path component, `*` matches zero or more characters. This pattern matches `dist/init.js` and `dist/pre-init.js`. The star cannot cross a slash to match `dist/lib/init.js`. |
| `dist/**/init.js` | The directory wildcard `**/` matches zero or more directories, so both `dist/init.js` and `dist/a/b/init.js` match. |

In this subset, literal characters are ASCII letters, digits, `.`, `_`, and `-`. After the optional leading `./`, each path component must be nonempty and cannot be `.` or `..`. Consecutive stars are defined only in the `**/` form. Behavior for other field types, non-string array elements, and patterns outside this subset is implementation-specific. [Pattern matching cases](./test-cases/patterns/)

See the [compatibility table](./package-side-effects-compatibility.md) for results by tool version and the [conformance cases](./test-cases/) for executable examples.
