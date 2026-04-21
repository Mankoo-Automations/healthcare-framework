import { Given } from '@cucumber/cucumber';
import type { TestWorld } from '../support/world';
import { openApplication } from '../support/step-actions';

// Everyday language (preferred for new scenarios)
Given('I open the application', async function (this: TestWorld) {
  await openApplication(this.page, this.env.baseUrl);
});

// Same action, older wording (still supported)
Given('the user opens the configured application base URL', async function (this: TestWorld) {
  await openApplication(this.page, this.env.baseUrl);
});
