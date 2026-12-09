# A used binding stays live

The consumer calls the exported function and reads the updated binding through a re-export. Marking the modules skippable cannot change either observation.

## Files

```js app.mjs
import { count, increment } from "./pkg/index.js";
increment();
console.log(count);
```

```json pkg/package.json
{"type": "module", "sideEffects": false}
```

```js pkg/index.js
export { count, increment } from "./counter.js";
```

```js pkg/counter.js
export let count = 0;
export function increment() {
  count++;
  console.log("increment");
}
```

## Expected output

```json
{"esm": ["increment", "1"]}
```
