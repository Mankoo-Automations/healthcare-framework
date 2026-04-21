import { setWorldConstructor, World, IWorldOptions } from '@cucumber/cucumber';
import type { BrowserContext, Page } from 'playwright';
import { EnvironmentConfig } from '../src/config/EnvironmentConfig';
import type { ScenarioRow } from '../src/data/TestDataWorkbookReader';

/**
 * TestWorld = shared browser + settings for one scenario.
 * In Gherkin you only write English; Cucumber connects that text to code in step_definitions/.
 */
export class TestWorld extends World {
  /** Same as `env` — technical name used in older Cucumber docs */
  readonly config: EnvironmentConfig;
  context!: BrowserContext;
  page!: Page;
  /** Filled when you use the “load test data …” step */
  currentTestRow?: ScenarioRow;

  constructor(options: IWorldOptions) {
    super(options);
    this.config = EnvironmentConfig.getInstance();
  }

  /** Friendly alias: all values from .env */
  get env(): EnvironmentConfig {
    return this.config;
  }
}

setWorldConstructor(TestWorld);
