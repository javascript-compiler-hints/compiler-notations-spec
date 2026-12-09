# A star within a component

A star within a component can match zero characters. It cannot consume a directory separator.

## Files

```js app.mjs
import "./pkg/dist/init.js";
import "./pkg/dist/nested/init.js";
console.log("app");
```

```json pkg/package.json
{"type": "module", "sideEffects": ["dist/*init.js"]}
```

```js pkg/dist/init.js
console.log("hit");
```

```js pkg/dist/nested/init.js
console.log("miss");
```

## Expected output

```json
{"esm": ["hit", "miss", "app"], "alsoAllowed": [["hit", "app"]]}
```
