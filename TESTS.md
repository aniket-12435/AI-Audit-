# Tests

## Overview
All tests are written using Jest and are executed via the command:
`npm test`

## Test Suite: Audit Engine (`tests/audit-engine.test.ts`)

1. **Test:** `calculates correct downgrade savings for oversized team plans`
   - **Covers:** Scenarios where a user has a Team/Business plan (e.g., Cursor Business) but only 1 or 2 seats. The engine should recommend downgrading to Pro and calculate the exact monthly savings.

2. **Test:** `identifies cheaper alternative for writing use-cases`
   - **Covers:** Scenarios where a user is paying for an expensive general-purpose tool (e.g., ChatGPT Plus) primarily for "writing". The engine should flag cheaper alternatives or API-direct options.

3. **Test:** `flags retail pricing when credits are applicable`
   - **Covers:** Validates that if a user is spending over a certain threshold ($X/mo) on AWS Anthropic or OpenAI, the engine flags that they are paying retail and should explore discounted credits.

4. **Test:** `correctly aggregates total monthly and annual savings`
   - **Covers:** Ensures that the sum of individual tool savings matches the grand total, and that annual savings correctly accounts for any 12-month compounding (minus any annual discounts assumed).

5. **Test:** `returns optimal status when no savings are found`
   - **Covers:** Scenarios where the user is on the most efficient plan for their use case (e.g., 1 user on Claude Pro for mixed use). Ensures the engine does not manufacture fake savings and honestly reports $0 savings.
