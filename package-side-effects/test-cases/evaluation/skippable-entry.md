# Version check in a skippable entry

The consumer uses a forwarded binding. The unconditional log models a development build in which the version check is enabled.

## Files

```js app.mjs
import { Watermark } from "./pkg/index.js";
console.log(Watermark);
```

```json pkg/package.json
{"type": "module", "sideEffects": ["*.css"]}
```

```js pkg/index.js
export { Watermark } from "./watermark.js";
console.log("check");
```

```js pkg/watermark.js
export const Watermark = "Watermark";
```

## Expected output

```json
{"esm": ["check", "Watermark"], "alsoAllowed": [["Watermark"]]}
```
