import { MaildropGraphQLClient } from './MaildropGraphQLClient';

const SIX_DIGIT = /\b(\d{6})\b/g;

/**
 * Polls Maildrop for the latest email and extracts a 6-digit OTP from plain or HTML body.
 */
export class OtpInboxService {
  constructor(
    private readonly client: MaildropGraphQLClient,
    private readonly mailbox: string,
    private readonly pollIntervalMs: number,
    private readonly maxWaitMs: number,
  ) {}

  static mailboxFromEmail(email: string): string {
    const local = email.split('@')[0] || '';
    if (!local) {
      throw new Error('Invalid email for Maildrop mailbox extraction');
    }
    return local;
  }

  async waitForLatestOtp(): Promise<string> {
    const deadline = Date.now() + this.maxWaitMs;
    let lastError: unknown;

    while (Date.now() < deadline) {
      try {
        const inboxList = await this.client.inbox(this.mailbox);
        const ordered = [...inboxList].sort(
          (a, b) => Date.parse(b.date || '') - Date.parse(a.date || ''),
        );
        for (const msg of ordered) {
          const { data, html } = await this.client.messageBody(this.mailbox, msg.id);
          const otp = this.extractSixDigit(data) || this.extractSixDigit(html);
          if (otp) {
            return otp;
          }
        }
      } catch (e) {
        lastError = e;
      }
      await new Promise((r) => setTimeout(r, this.pollIntervalMs));
    }

    throw new Error(
      `Timed out waiting for 6-digit OTP in Maildrop mailbox "${this.mailbox}". Last error: ${String(lastError)}`,
    );
  }

  private extractSixDigit(text: string): string | undefined {
    if (!text) return undefined;
    const matches = [...text.matchAll(SIX_DIGIT)];
    if (matches.length === 0) return undefined;
    return matches[matches.length - 1][1];
  }
}
