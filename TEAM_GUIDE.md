# Team guide — how to use this test framework

This project checks your app in a **browser**, like a real user. You mostly write **plain English** scenarios. Code changes stay **small and local** when something new is needed.

---

## The idea in one picture

1. **`features/*.feature`** — What to test (everyone can read and edit this).
2. **`step_definitions/*.ts`** — Connects English lines to actions (developers copy the existing pattern).
3. **`.env`** — Where the app runs, logins, and other settings (never commit real passwords).
4. **`test-data/*.xlsx`** — Rows of test data (positive and negative cases).
5. **`support/app-locators.ts`** — **One file** where developers update selectors when the UI changes.
6. **`STEPS.md`** — Auto list of every `Given` / `When` / `Then` you can use (run `npm run steps:list` to refresh).

---

## What you need installed

- **Node.js** 20 or newer  
- Run once in this folder: `npm install` then `npm run playwright:install` then `npm run prepare:test-data`

---

## Run tests

| Command | When to use |
|--------|-------------|
| `npm test` | Normal run (security checks first) |
| `npm run test:smoke` | **Only** scenarios tagged `@smoke` (fast gate) |
| `npm run test:no-security-gate` | Quick run without the extra security step |
| `npm run test:parallel` | Same as default, but uses several workers |
| `npm run steps:list` | Refreshes **`STEPS.md`** from the code |
| `npm run typecheck` | Makes sure TypeScript still compiles |

After a run, open **`reports/custom-graph-report.html`** to see **which feature and scenario failed** (if any).

If a run fails, check **`reports/traces/`** (when `PLAYWRIGHT_TRACE` is not `off`) — open a `.zip` at [trace.playwright.dev](https://trace.playwright.dev).

---

## Tags (simple routing)

| Tag | Meaning |
|-----|---------|
| `@smoke` | Runs in `npm run test:smoke` — keep these tiny and stable. |
| `@regression` | Example: wider coverage; still runs in the **default** profile. |
| `@integration` / `@maildrop` | **Off** unless you set `RUN_INTEGRATION=true` in the environment. |

---

## Write a new scenario (usually no coding)

1. Open **`STEPS.md`** and copy step sentences that already exist.
2. Put them in **`features/your-file.feature`** in order: **Given → When → Then**.

```gherkin
@smoke
Feature: Short name

  Scenario: Short example
    Given I open the application
    Then I should see text "Welcome"
```

3. If you need a **new** sentence, ask a developer to add **one** small block in `step_definitions/` (same style as the others).

**Useful “Then” checks (already wired):**

- `Then I should see text "…"`
- `Then the page address should contain "…"`
- `Then the page title should contain "…"`
- `Then I should see the expected text from test data` (after a `Given I load test data …` step)

---

## Excel test data (positive / negative)

Run `npm run prepare:test-data` to create a sample file.

| Column | Meaning |
|--------|---------|
| ScenarioId | Code you use in Gherkin |
| Description | Human-readable note |
| Field | What part of the form it is |
| Value | What to type or send |
| **Expected** | Text that must **appear on the page** for the “expected text from test data” step |
| Notes | Optional |

Sheets must be named **`Positive`** and **`Negative`**.  
When you change **`BASE_URL`** to your real app, update the **Expected** cell to match text that really appears.

---

## When the UI changes (developers)

1. Open **`support/app-locators.ts`** and adjust the strings (prefer `data-testid` from the app team).  
2. Re-run `npm test`.  
3. No need to touch Java logic unless a **brand-new** action is needed.

---

## Flaky tests (optional retries)

In `.env` you can set:

- `CUCUMBER_RETRY=1` — retry failing scenarios once.  
- `CUCUMBER_RETRY_TAG_FILTER=@flaky` — only retry scenarios tagged `@flaky` (add that tag in the feature file).

Use retries **sparingly**; fix the root cause when you can.

---

## Locator helper (optional)

`npx ts-node --transpile-only scripts/suggest-locators.ts path/to/snippet.html`

Prints **suggested** selectors — hints only.

---

## Maildrop OTP (sign-up emails)

Use **`something@maildrop.cc`**. Do **not** use Maildrop for real patient or PHI email.

---

## Folder map

| Folder | Who usually edits |
|--------|-------------------|
| `features/` | Whole team |
| `step_definitions/` | Developers (thin files) |
| `support/` | Developers — especially **`app-locators.ts`**, `step-actions.ts`, `assertions.ts` |
| `src/` | Developers (env, Excel, Maildrop, reporting) |
| `scripts/` | Developers (security, sample data, step list) |

---

## When to ask a developer

- You need a **new** step sentence that is not in **`STEPS.md`**.
- The app added a **new screen** or flow.
- Excel needs a **new loading rule**, not just new rows.

---

That is the whole framework: **features + STEPS.md + env + data** for everyone; **`app-locators.ts` + small step files** when the product changes.
