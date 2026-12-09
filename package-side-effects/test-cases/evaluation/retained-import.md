# An effectful dependency with a separate retained import

The application also imports the registration module directly. Its effect must occur exactly once, whether the component is skipped or kept.

## Files

```js app.mjs
import "./pkg/component.js";
import "./pkg/register.js";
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
{"esm": ["registered", "app"]}
```
