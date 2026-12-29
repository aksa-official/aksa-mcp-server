# Input Sanitization & Schema Validation

Use `src/sanitize.ts` and `src/validator.ts` before forwarding untrusted agent arguments:

- `sanitizeText()` strips ASCII control characters and enforces a maximum length.
- `isSafeId()` checks opaque IDs against `[A-Za-z0-9._:-]{1,128}`.
- `isSafeHttpUrl()` allows only `https:` and `http:` URLs.
- `stripUnsafeKeys()` recursively removes `__proto__`, `constructor`, and `prototype`.
- `validateToolArgs()` checks required keys, types, ranges, enums, and `additionalProperties: false`.
