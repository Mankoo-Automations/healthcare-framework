import type { Page } from 'playwright';
import type { EnvironmentConfig } from '../config/EnvironmentConfig';

/**
 * Shared page abstraction — OOP base for screen-specific page objects.
 */
export abstract class BasePage {
  constructor(
    protected readonly page: Page,
    protected readonly config: EnvironmentConfig,
  ) {}

  protected url(path = ''): string {
    const base = this.config.baseUrl.replace(/\/$/, '');
    const p = path.startsWith('/') ? path : `/${path}`;
    return `${base}${p}`;
  }

  async goto(path = ''): Promise<void> {
    await this.page.goto(this.url(path), { waitUntil: 'domcontentloaded' });
  }
}
