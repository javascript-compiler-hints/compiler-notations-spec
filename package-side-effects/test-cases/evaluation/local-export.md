# A used local export requires evaluating its module

The application needs a locally initialized binding. Evaluating the module must preserve both its top-level log and the effect of initializing that binding.

## Files

```js app.mjs
import { value } from "./pkg/index.js";
console.log(value);
```

```json pkg/package.json
{"type": "module", "sideEffects": false}
```

```js pkg/index.js
console.log("module");

function initialize() {
  console.log("initialize");
  return 42;
}

export const value = initialize();
```

## Expected output

```json
{"esm": ["module", "initialize", "42"]}
```
