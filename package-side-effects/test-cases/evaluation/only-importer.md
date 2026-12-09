# An effectful dependency with only a skippable importer

Only the skippable component imports the registration module. Skipping the component can remove the registration effect with it.

## Files

```js app.mjs
import "./pkg/component.js";
console.log("app");
```

```json pkg/package.json
{"type": "module", "sideEffects": ["./register.js"]}
```

```js pkg/component.js
import "./register.js";
```

```js pkg/register.js
console.log("registered");
```

## Expected output

```json
{"esm": ["registered", "app"], "alsoAllowed": [["app"]]}
```
