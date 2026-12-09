# Package declarations have local scope

The application imports both packages directly. The outer package permits skipping its own initialization. The nested dependency declares its initialization effectful.

## Files

```js app.mjs
import "./pkg/init.js";
import "./pkg/node_modules/inner/init.js";
console.log("app");
```

```json pkg/package.json
{"type": "module", "sideEffects": false}
```

```js pkg/init.js
console.log("outer");
```

```json pkg/node_modules/inner/package.json
{"type": "module", "sideEffects": true}
```

```js pkg/node_modules/inner/init.js
console.log("inner");
```

## Expected output

```json
{"esm": ["outer", "inner", "app"], "alsoAllowed": [["inner", "app"]]}
```
