# 0003: English and Urdu from the start

**Status:** Accepted

## Decision

The site ships in English and Urdu, with a switch in the header. English is
the default and lives at `/`; Urdu lives at `/ur`.

## Rules that follow

- All text comes from `src/messages/en.json` and `ur.json`, same keys in both.
- Layouts use start and end, never left and right, so Urdu (right to left)
  flips by itself.
- Text stored in the database that visitors read has an English and an Urdu
  field. Urdu falls back to English when empty.
