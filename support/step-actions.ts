import type { Page } from 'playwright';
import type { EnvironmentConfig } from '../src/config/EnvironmentConfig';
import { MaildropGraphQLClient } from '../src/integrations/MaildropGraphQLClient';
import { OtpInboxService } from '../src/integrations/OtpInboxService';
import { AppLocators } from './app-locators';

/**
 * Small, named helpers so step_definitions stay short and readable.
 * Test authors work in .feature files; they normally do not open this file.
 * To change selectors, edit support/app-locators.ts (one place).
 */

export async function openApplication(page: Page, baseUrl: string): Promise<void> {
  if (!baseUrl?.trim()) {
    throw new Error('BASE_URL is empty. Set it in the .env file (copy from .env.example).');
  }
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
}

export async function signInWithEnvCredentials(page: Page, cfg: EnvironmentConfig): Promise<void> {
  const u = cfg.appUsername;
  const p = cfg.appPassword;
  if (!u || !p) {
    throw new Error('Set APP_USERNAME and APP_PASSWORD in the .env file for this step.');
  }
  await page.locator(AppLocators.login.username).first().fill(u);
  await page.locator(AppLocators.login.password).first().fill(p);
  await page.locator(AppLocators.login.submit).first().click();
}

export async function fillOtpFromMaildrop(page: Page, cfg: EnvironmentConfig, email: string): Promise<void> {
  const mailbox = OtpInboxService.mailboxFromEmail(email);
  const client = new MaildropGraphQLClient(cfg.maildrop.graphqlUrl);
  const otpService = new OtpInboxService(
    client,
    mailbox,
    cfg.maildrop.otpPollIntervalMs,
    cfg.maildrop.otpMaxWaitMs,
  );
  const otp = await otpService.waitForLatestOtp();
  await page.locator(AppLocators.otp).first().fill(otp);
}
