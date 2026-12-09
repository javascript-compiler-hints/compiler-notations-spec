# A slashless pattern

A slashless pattern matches the final path component at any depth. Matching covers the entire component.

## Files

```js app.mjs
import "./pkg/lib/deep/a.init.js";
import "./pkg/lib/deep/a.init.js.map.js";
console.log("app");
```

```json pkg/package.json
{"type": "module", "sideEffects": ["*.init.js"]}
```

```js pkg/lib/deep/a.init.js
console.log("hit");
```

```js pkg/lib/deep/a.init.js.map.js
console.log("miss");
```

## Expected output

```json
{"esm": ["hit", "miss", "app"], "alsoAllowed": [["hit", "app"]]}
```
