---
agent: 'agent'
description: 'Senior review of the current changes before committing'
---
Review my uncommitted changes (`git diff` and untracked files) as a staff engineer, against
`.github/copilot-instructions.md`. Do not modify files; report only.

Check, in this order, and answer each with **OK / PROBLEM + file:line + fix**:
1. Behaviour: bugs, edge cases, error handling, race conditions, idempotency.
2. Security and privacy: input validation, rate limiting, secrets, personal data in logs or
   responses, consent rules, endpoints that should be internal.
3. Architecture: thin views, service/selector split, Zod-derived types, no business logic in the
   frontend, patterns used only where they solve a real problem.
4. Tests: new behaviour covered, fixed bugs have a regression test, no weakened assertions.
5. Accessibility of any UI change (semantics, focus, `aria-live`, no-JS fallback).
6. Size and hygiene: files over 200 lines, dead code, new dependencies, migrations edited.
Then run the verification commands and report results. End with a verdict: READY / NOT READY.
