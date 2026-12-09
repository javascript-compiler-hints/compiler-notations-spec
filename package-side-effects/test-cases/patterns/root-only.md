# A leading dot and slash anchor a basename

The leading `./` anchors a filename at the package root. The nested file would match a slashless `init.js` pattern.

## Files

```js app.mjs
import "./pkg/init.js";
import "./pkg/sub/init.js";
console.log("app");
```

```json pkg/package.json
{"type": "module", "sideEffects": ["./init.js"]}
```

```js pkg/init.js
console.log("root");
```

```js pkg/sub/init.js
console.log("nested");
```

## Expected output

```json
{"esm": ["root", "nested", "app"], "alsoAllowed": [["root", "app"]]}
```
