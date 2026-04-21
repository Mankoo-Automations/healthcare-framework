import * as fs from 'fs';
import * as path from 'path';
import { BeforeAll, AfterAll, Before, After } from '@cucumber/cucumber';
import * as messages from '@cucumber/messages';
import { chromium, firefox, webkit, type Browser } from 'playwright';
import type { TestWorld } from './world';
import { EnvironmentConfig } from '../src/config/EnvironmentConfig';

let browser: Browser | undefined;

function pickBrowser() {
  const cfg = EnvironmentConfig.getInstance();
  if (cfg.browser === 'firefox') return firefox;
  if (cfg.browser === 'webkit') return webkit;
  return chromium;
}

BeforeAll(async function () {
  const cfg = EnvironmentConfig.getInstance();
  browser = await pickBrowser().launch({ headless: cfg.headless });
});

AfterAll(async function () {
  await browser?.close().catch(() => undefined);
  browser = undefined;
});

Before(async function (this: TestWorld) {
  if (!browser) {
    throw new Error('Browser did not start. Ask a developer to check support/hooks.ts.');
  }

  const videoRoot = path.join(process.cwd(), 'reports', 'videos');
  if (this.env.playwrightRecordVideo) {
    fs.mkdirSync(videoRoot, { recursive: true });
  }

  this.context = await browser.newContext({
    recordVideo: this.env.playwrightRecordVideo ? { dir: videoRoot } : undefined,
  });
  this.page = await this.context.newPage();
  this.page.setDefaultTimeout(this.env.defaultTimeoutMs);

  if (this.env.playwrightTrace !== 'off') {
    await this.context.tracing.start({ screenshots: true, snapshots: true, sources: true });
  }
});

After(async function (this: TestWorld, { result, pickle }) {
  const failed = result?.status === messages.TestStepResultStatus.FAILED;
  const safeSlug = (pickle?.name || 'scenario')
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 72);
  const stamp = Date.now();

  if (failed && this.page) {
    const png = await this.page.screenshot({ fullPage: true }).catch(() => undefined);
    if (png) {
      await this.attach(png, 'image/png');
    }
  }

  if (this.context && this.env.playwrightTrace !== 'off') {
    const tracesDir = path.join(process.cwd(), 'reports', 'traces');
    fs.mkdirSync(tracesDir, { recursive: true });
    const shouldSave =
      this.env.playwrightTrace === 'always' ||
      (this.env.playwrightTrace === 'on-failure' && failed);
    try {
      if (shouldSave) {
        const traceFile = path.join(tracesDir, `${stamp}-${safeSlug}.zip`);
        await this.context.tracing.stop({ path: traceFile });
        console.error(`Playwright trace saved: ${traceFile}`);
      } else {
        await this.context.tracing.stop();
      }
    } catch {
      /* tracing may already be stopped */
    }
  }

  const vid = this.page?.video();
  await this.page?.close().catch(() => undefined);

  let videoPath: string | undefined;
  if (vid && failed) {
    videoPath = await vid.path().catch(() => undefined);
  }

  await this.context?.close().catch(() => undefined);

  if (videoPath && fs.existsSync(videoPath)) {
    try {
      await this.attach(fs.readFileSync(videoPath), 'video/webm');
    } catch {
      /* attachment size / runner limits */
    }
  }
});
