# A bare import under true

The log makes module evaluation observable. The declaration grants no permission to omit the log.

## Files

```js app.mjs
import "./pkg/init.js";
console.log("app");
```

```json pkg/package.json
{"type": "module", "sideEffects": true}
```

```js pkg/init.js
console.log("init");
```

## Expected output

```json
{"esm": ["init", "app"]}
```
