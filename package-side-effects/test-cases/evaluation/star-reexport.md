# A star re-export forwards a used binding

The used binding has exactly one defining module. A tool may skip evaluation of the barrel while retaining the call to the exported function.

## Files

```js app.mjs
import { render } from "./pkg/index.js";
render();
```

```json pkg/package.json
{"type": "module", "sideEffects": false}
```

```js pkg/index.js
export * from "./render.js";
console.log("barrel");
```

```js pkg/render.js
export function render() {
  console.log("render");
}
```

## Expected output

```json
{"esm": ["barrel", "render"], "alsoAllowed": [["render"]]}
```
