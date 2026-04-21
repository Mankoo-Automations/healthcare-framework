import * as dotenv from 'dotenv';
import * as path from 'path';

export type DeploymentEnvironment = 'Dev' | 'QA' | 'UAT';

/**
 * Reads your `.env` file once. Test authors normally only edit `.env` / `.env.example`, not this class.
 */
export class EnvironmentConfig {
  private static instance: EnvironmentConfig | undefined;

  readonly deployment: DeploymentEnvironment;
  readonly baseUrl: string;
  readonly appUsername: string;
  readonly appPassword: string;
  readonly browser: 'chromium' | 'firefox' | 'webkit';
  readonly headless: boolean;
  readonly defaultTimeoutMs: number;
  readonly testDataWorkbookPath: string;
  /** off | on-failure | always — traces land in reports/traces/ */
  readonly playwrightTrace: 'off' | 'on-failure' | 'always';
  /** Saves WebM under reports/videos/ (larger files; turn on when debugging). */
  readonly playwrightRecordVideo: boolean;
  readonly maildrop: {
    mailbox: string;
    graphqlUrl: string;
    otpPollIntervalMs: number;
    otpMaxWaitMs: number;
  };

  private constructor() {
    dotenv.config({ path: path.resolve(process.cwd(), '.env') });

    const env = (process.env.ENVIRONMENT || 'QA').trim();
    if (!['Dev', 'QA', 'UAT'].includes(env)) {
      throw new Error(`ENVIRONMENT must be Dev, QA, or UAT. Got: ${env}`);
    }
    this.deployment = env as DeploymentEnvironment;

    this.baseUrl = process.env.BASE_URL || '';
    this.appUsername = process.env.APP_USERNAME || '';
    this.appPassword = process.env.APP_PASSWORD || '';

    const b = (process.env.BROWSER || 'chromium').toLowerCase();
    this.browser = b === 'firefox' || b === 'webkit' ? b : 'chromium';
    this.headless = (process.env.HEADLESS || 'true').toLowerCase() !== 'false';
    this.defaultTimeoutMs = parseInt(process.env.DEFAULT_TIMEOUT_MS || '30000', 10);

    this.testDataWorkbookPath = path.resolve(
      process.cwd(),
      process.env.TEST_DATA_WORKBOOK_PATH || 'test-data/healthcare-test-data.xlsx',
    );

    const traceRaw = (process.env.PLAYWRIGHT_TRACE || 'on-failure').toLowerCase();
    this.playwrightTrace =
      traceRaw === 'off' || traceRaw === 'always' || traceRaw === 'on-failure'
        ? (traceRaw as 'off' | 'on-failure' | 'always')
        : 'on-failure';

    this.playwrightRecordVideo = (process.env.PLAYWRIGHT_RECORD_VIDEO || 'false').toLowerCase() === 'true';

    this.warnIfEnvironmentAndUrlMismatch();

    this.maildrop = {
      mailbox: process.env.MAILDROP_MAILBOX || '',
      graphqlUrl: process.env.MAILDROP_GRAPHQL_URL || 'https://api.maildrop.cc/graphql',
      otpPollIntervalMs: parseInt(process.env.MAILDROP_OTP_POLL_INTERVAL_MS || '2000', 10),
      otpMaxWaitMs: parseInt(process.env.MAILDROP_OTP_MAX_WAIT_MS || '60000', 10),
    };
  }

  static getInstance(): EnvironmentConfig {
    if (!EnvironmentConfig.instance) {
      EnvironmentConfig.instance = new EnvironmentConfig();
    }
    return EnvironmentConfig.instance;
  }

  static resetForTests(): void {
    EnvironmentConfig.instance = undefined;
  }

  /** Soft check only — does not fail the run. */
  private warnIfEnvironmentAndUrlMismatch(): void {
    if (!this.baseUrl) return;
    try {
      const host = new URL(this.baseUrl).hostname.toLowerCase();
      if (this.deployment === 'QA' && (host.includes('dev.') || host.startsWith('dev-'))) {
        console.warn(
          '[ENV] ENVIRONMENT is QA but BASE_URL hostname looks like Dev. Fix .env if this was not intentional.',
        );
      }
      if (this.deployment === 'UAT' && (host.includes('dev.') || host.includes('qa.'))) {
        console.warn(
          '[ENV] ENVIRONMENT is UAT but BASE_URL hostname looks like Dev/QA. Fix .env if this was not intentional.',
        );
      }
    } catch {
      /* ignore invalid URL */
    }
  }
}
