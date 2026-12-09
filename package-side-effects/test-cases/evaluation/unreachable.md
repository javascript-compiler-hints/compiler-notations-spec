# Matching a file does not import it

An application uses one file in a package. Listing a sibling in `sideEffects` cannot cause that sibling's initializer to run.

## Files

```js app.mjs
import { value } from "./pkg/value.js";
console.log(value);
```

```json pkg/package.json
{"type": "module", "sideEffects": ["./unreachable.js"]}
```

```js pkg/value.js
export const value = "app";
```

```js pkg/unreachable.js
console.log("unreachable");
```

## Expected output

```json
{"esm": ["app"]}
```
