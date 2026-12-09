# An effectful dependency with a separate retained import

Both modules are reachable in the source graph. The dependency executes if a path to it survives; ESM evaluates it only once even if both paths survive.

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

## Allowed output

```json
[["registered", "app"]]
```
