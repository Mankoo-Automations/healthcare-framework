import { Then } from '@cucumber/cucumber';
import type { TestWorld } from '../support/world';
import {
  assertExpectedFromTestData,
  assertTextVisible,
  assertTitleContains,
  assertUrlContains,
} from '../support/assertions';

Then('I should see text {string}', async function (this: TestWorld, text: string) {
  await assertTextVisible(this.page, text, this.env.defaultTimeoutMs);
});

Then('the page address should contain {string}', async function (this: TestWorld, fragment: string) {
  await assertUrlContains(this.page, fragment, this.env.defaultTimeoutMs);
});

Then('the page title should contain {string}', async function (this: TestWorld, fragment: string) {
  await assertTitleContains(this.page, fragment, this.env.defaultTimeoutMs);
});

Then('I should see the expected text from test data', async function (this: TestWorld) {
  if (!this.currentTestRow) {
    throw new Error('Load test data first using: Given I load test data "…" from "positive" sheet');
  }
  await assertExpectedFromTestData(this.page, this.currentTestRow, this.env.defaultTimeoutMs);
});
