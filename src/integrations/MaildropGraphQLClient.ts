/**
 * Maildrop public GraphQL API (no auth as of docs). Use only for disposable inboxes — never for PHI.
 * @see https://docs.maildrop.cc/api-reference/overview
 */

export interface MaildropMessageSummary {
  id: string;
  subject: string;
  date: string;
  headerfrom: string;
}

export class MaildropGraphQLClient {
  constructor(private readonly graphqlUrl: string) {}

  async inbox(mailbox: string): Promise<MaildropMessageSummary[]> {
    const query = `query Inbox($m: String!) { inbox(mailbox: $m) { id subject date headerfrom } }`;
    const body = JSON.stringify({ query, variables: { m: mailbox } });
    const res = await fetch(this.graphqlUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body,
    });
    if (!res.ok) {
      throw new Error(`Maildrop inbox HTTP ${res.status}`);
    }
    const json = (await res.json()) as {
      data?: { inbox?: MaildropMessageSummary[] };
      errors?: { message: string }[];
    };
    if (json.errors?.length) {
      throw new Error(json.errors.map((e) => e.message).join('; '));
    }
    return json.data?.inbox ?? [];
  }

  async messageBody(mailbox: string, id: string): Promise<{ data: string; html: string }> {
    const query = `query Msg($m: String!, $id: String!) { message(mailbox: $m, id: $id) { data html } }`;
    const body = JSON.stringify({ query, variables: { m: mailbox, id } });
    const res = await fetch(this.graphqlUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body,
    });
    if (!res.ok) {
      throw new Error(`Maildrop message HTTP ${res.status}`);
    }
    const json = (await res.json()) as {
      data?: { message?: { data: string; html: string } };
      errors?: { message: string }[];
    };
    if (json.errors?.length) {
      throw new Error(json.errors.map((e) => e.message).join('; '));
    }
    const msg = json.data?.message;
    if (!msg) {
      throw new Error('Maildrop message payload empty');
    }
    return { data: msg.data || '', html: msg.html || '' };
  }
}
