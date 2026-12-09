# A bare import under false

The log makes module evaluation observable. The declaration permits skipping the imported file. Keeping it is also valid.

## Files

```js app.mjs
import "./pkg/init.js";
console.log("app");
```

```json pkg/package.json
{"type": "module", "sideEffects": false}
```

```js pkg/init.js
console.log("init");
```

## Expected output

```json
{"esm": ["init", "app"], "alsoAllowed": [["app"]]}
```
