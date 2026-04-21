import { Given } from '@cucumber/cucumber';
import type { TestWorld } from '../support/world';
import { TestDataWorkbookReader } from '../src/data/TestDataWorkbookReader';

Given('I load test data {string} from {string} sheet', async function (this: TestWorld, scenarioId: string, polarity: string) {
  const p = polarity.toLowerCase() === 'negative' ? 'negative' : 'positive';
  const reader = new TestDataWorkbookReader(this.env.testDataWorkbookPath);
  const row = await reader.findByScenarioId(p, scenarioId);
  if (!row) {
    throw new Error(`No row "${scenarioId}" on the ${p} sheet. Check your Excel file.`);
  }
  this.currentTestRow = row;
});

Given('test data row {string} from {string} sheet', async function (this: TestWorld, scenarioId: string, polarity: string) {
  const p = polarity.toLowerCase() === 'negative' ? 'negative' : 'positive';
  const reader = new TestDataWorkbookReader(this.env.testDataWorkbookPath);
  const row = await reader.findByScenarioId(p, scenarioId);
  if (!row) {
    throw new Error(`No row "${scenarioId}" on ${p} sheet`);
  }
  this.currentTestRow = row;
});
