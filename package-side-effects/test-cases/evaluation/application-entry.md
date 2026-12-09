# The application entry is an evaluation root

The host explicitly runs the application. A package-wide declaration permits skipping unused imports but supplies no permission to suppress the application's own observable output.

## Files

```js app.mjs
console.log("entry");
```

```json package.json
{"type": "module", "sideEffects": false}
```

## Expected output

```json
{"esm": ["entry"]}
```
