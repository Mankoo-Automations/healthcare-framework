import type { Page } from 'playwright';
import type { ScenarioRow } from '../src/data/TestDataWorkbookReader';

const FALLBACK_MS = 30_000;

/**
 * Small checks used by plain-language "Then …" steps.
 * If a step fails here, the message is meant for humans reading the report.
 */

export async function assertTextVisible(page: Page, text: string, timeoutMs?: number): Promise<void> {
  const t = timeoutMs ?? FALLBACK_MS;
  const locator = page.getByText(text, { exact: false }).first();
  await locator.waitFor({ state: 'visible', timeout: t });
}

export async function assertUrlContains(page: Page, fragment: string, timeoutMs?: number): Promise<void> {
  const t = timeoutMs ?? FALLBACK_MS;
  await page.waitForURL((url) => url.toString().includes(fragment), { timeout: t });
}

export async function assertTitleContains(page: Page, fragment: string, timeoutMs?: number): Promise<void> {
  const t = timeoutMs ?? FALLBACK_MS;
  await page.waitForFunction(
    (needle: string) => document.title.includes(needle),
    fragment,
    { timeout: t },
  );
}

/** Uses the "Expected" column from the Excel row you loaded earlier in the scenario. */
export async function assertExpectedFromTestData(page: Page, row: ScenarioRow, timeoutMs?: number): Promise<void> {
  const expected = (row.expected || '').trim();
  if (!expected) {
    throw new Error('The test data row has an empty "Expected" cell. Fill it in Excel.');
  }
  await assertTextVisible(page, expected, timeoutMs);
}
