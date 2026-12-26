---
"@superuikit/components": minor
---

**Breaking:** `toast()` and `snackbar()` return `{ update, close }`. Before, they returned nothing. If you call one as the short body of an effect, add braces: `useEffect(() => { toast(…); })`. React takes what an effect returns for its cleanup.
