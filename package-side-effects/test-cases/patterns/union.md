# Match any entry in the list, respecting case

Either listed basename is sufficient, including at the package root. The uppercase spelling matches neither pattern. The repeated pattern must not affect evaluation count.

## Files

```js app.mjs
import "./pkg/one.js";
import "./pkg/sub/two.js";
import "./pkg/sub/ONE.js";
console.log("app");
```

```json pkg/package.json
{"type": "module", "sideEffects": ["one.js", "two.js", "one.js"]}
```

```js pkg/one.js
console.log("one");
```

```js pkg/sub/two.js
console.log("two");
```

```js pkg/sub/ONE.js
console.log("uppercase");
```

## Expected output

```json
{"esm": ["one", "two", "uppercase", "app"], "alsoAllowed": [["one", "two", "app"]]}
```
