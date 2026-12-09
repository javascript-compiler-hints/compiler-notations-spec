# The `package.json` `sideEffects` field (draft proposal)

## Overview

A package author can use `sideEffects` to tell a bundler which files must run for their effects when imported, even if none of their exports are used. The field originated in webpack and is also recognized by other bundlers. This draft proposes a common interpretation for statically resolved ECMAScript imports and re-exports. See the [webpack guide](https://webpack.js.org/guides/tree-shaking/#mark-the-file-as-side-effect-free) and [esbuild documentation](https://esbuild.github.io/api/#ignore-annotations).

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

Match against the resolved file's path relative to its package root. For example, `./dist/register.js` selects that specific file. The proposed pattern subset follows webpack's interpretation of slashless patterns: `*.css` matches both `base.css` and `dist/theme/base.css`. Package authors should list the paths they publish, which may differ from their source paths. The declaration applies within the declaring package; each dependency can supply its own declaration. [webpack pattern examples](https://webpack.js.org/guides/tree-shaking/#mark-the-file-as-side-effect-free)

## Semantics

1. **Skipping evaluation is optional.** If the author permits a file to be skipped and none of its own bindings are needed, a bundler may omit its evaluation. This applies even to a bare import such as `import "./register.js"`. A bundler may also preserve the import and evaluate the file normally.
2. **Used exports still have to work.** If a consumer uses a re-export, a bundler may follow it to the defining module and skip an intermediate file whose evaluation the author permits it to omit. It must preserve the value and behavior of the binding the consumer uses. The field gives no permission to discard the effects of calling an exported function.
3. **Preserve required effects on live import paths.** If a file marked as potentially effectful is imported along a retained evaluation path, the bundler must preserve its observable effects and their ordering. Marking the file does not itself create a path to it. If a skipped module was the only importer of a stylesheet, the stylesheet may disappear with that module even when it matches `*.css`. A separate retained import of the same stylesheet still matters.

A bundler may produce any equivalent output: a separate module, inlined statements, or code simplified by independent analysis. For example, if a build fixes a development guard to `false`, its body has no observable effect to preserve. The field does not change how an ECMAScript runtime evaluates an unbundled import.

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

**Local verification.** webpack 5.99.9 (development mode, Node target) and esbuild 0.25.12 (bundling for Node) produced outputs within these bounds for every declaration in the table. An additional run with `[]` used the same expectations as `false`. Each case ran with the guard set to both `true` and `false`. These checks cover this re-export example only.

## Scope for review

- **Pattern syntax.** Which additional glob features should all implementations support? Webpack documents braces and character classes. Rspack also accepts a single string. This draft proposes booleans and arrays of strings as the portable forms. [webpack guide](https://webpack.js.org/guides/tree-shaking/#mark-the-file-as-side-effect-free) · [Rspack guide](https://rspack.rs/guide/optimization/tree-shaking#side-effects-analysis)
- **Resolution and other module systems.** The examples assume the tool has already resolved a file and identified its owning package. CommonJS `require()`, dynamic imports, and virtual modules need their own cases before extending these rules to them.
- **Implementation evidence.** A report should identify the tool version, configuration, resolved file, and observed behavior. The example above can distinguish loss of a required effect from a tool declining an optional optimization. It can also be run with the development guard set to `false` as a control. [Compiler hints project](https://github.com/javascript-compiler-hints/compiler-notations-spec)
