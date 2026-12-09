# A recursive directory wildcard

The double-star directory component matches both zero and multiple directories under dist. The prefix anchors the match at the package root.

## Files

```js app.mjs
import "./pkg/dist/init.js";
import "./pkg/dist/a/b/init.js";
import "./pkg/other/dist/init.js";
console.log("app");
```

```json pkg/package.json
{"type": "module", "sideEffects": ["./dist/**/init.js"]}
```

```js pkg/dist/init.js
console.log("root");
```

```js pkg/dist/a/b/init.js
console.log("nested");
```

```js pkg/other/dist/init.js
console.log("other");
```

## Expected output

```json
{"esm": ["root", "nested", "other", "app"], "alsoAllowed": [["root", "nested", "app"]]}
```
