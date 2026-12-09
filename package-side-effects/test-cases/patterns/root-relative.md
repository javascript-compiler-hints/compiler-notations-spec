# A root-relative path

The same basename in another directory does not match an exact path. A second, unmatched pattern does not cancel the first match.

## Files

```js app.mjs
import "./pkg/dist/init.js";
import "./pkg/dist/nested/init.js";
console.log("app");
```

```json pkg/package.json
{"type": "module", "sideEffects": ["./dist/init.js", "other.js"]}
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
