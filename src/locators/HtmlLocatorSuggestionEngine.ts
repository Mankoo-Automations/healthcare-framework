/**
 * Heuristic locator suggestions from raw HTML + optional Gherkin step text.
 * No DOM library — keeps dependency surface smaller. Best-effort only.
 */

export interface LocatorCandidate {
  kind: 'role' | 'testid' | 'id' | 'name' | 'placeholder' | 'label' | 'css' | 'text';
  selector: string;
  confidence: 'high' | 'medium' | 'low';
  note?: string;
}

export class HtmlLocatorSuggestionEngine {
  suggestFromHtml(html: string, stepHint?: string): LocatorCandidate[] {
    const candidates: LocatorCandidate[] = [];
    const hint = (stepHint || '').toLowerCase();

    for (const tag of ['button', 'a', 'input', 'textarea', 'select']) {
      const re = new RegExp(`<${tag}\\b[^>]*>`, 'gi');
      let m: RegExpExecArray | null;
      while ((m = re.exec(html)) !== null) {
        const chunk = m[0];
        const testId = attr(chunk, 'data-testid') || attr(chunk, 'data-test-id');
        const id = attr(chunk, 'id');
        const name = attr(chunk, 'name');
        const placeholder = attr(chunk, 'placeholder');
        const aria = attr(chunk, 'aria-label');
        const type = attr(chunk, 'type');
        const textContent = stripTags(chunk);

        if (testId) {
          candidates.push({
            kind: 'testid',
            selector: `[data-testid="${escapeQuotes(testId)}"]`,
            confidence: 'high',
          });
        }
        if (id) {
          candidates.push({ kind: 'id', selector: `#${cssEscapeId(id)}`, confidence: 'high' });
        }
        if (name) {
          candidates.push({
            kind: 'name',
            selector: `${tag}[name="${escapeQuotes(name)}"]`,
            confidence: name.length > 2 ? 'high' : 'medium',
          });
        }
        if (placeholder) {
          candidates.push({
            kind: 'placeholder',
            selector: `${tag}[placeholder="${escapeQuotes(placeholder)}"]`,
            confidence: 'medium',
          });
        }
        if (aria) {
          candidates.push({
            kind: 'role',
            selector: `[aria-label="${escapeQuotes(aria)}"]`,
            confidence: 'medium',
          });
        }
        if (tag === 'button' || tag === 'a') {
          const t = textContent.trim();
          if (t) {
            candidates.push({
              kind: 'text',
              selector: `${tag}:has-text("${escapeQuotes(t)}")`,
              confidence: 'medium',
              note: 'Playwright pseudo-selector',
            });
          }
        }
        if (tag === 'input' && type) {
          candidates.push({
            kind: 'css',
            selector: `input[type="${escapeQuotes(type)}"]`,
            confidence: 'low',
          });
        }
      }
    }

    const dedup = dedupeCandidates(candidates);
    if (!hint) return dedup.sort(byConfidence);

    return dedup
      .filter((c) => matchesHint(c, hint))
      .sort(byConfidence)
      .concat(dedup.filter((c) => !matchesHint(c, hint)).sort(byConfidence));
  }

  suggestFromFeatureAndHtml(featureText: string, html: string): LocatorCandidate[] {
    const lines = featureText.split(/\r?\n/).map((l) => l.trim());
    const steps = lines.filter((l) => /^(Given|When|Then|And|But)\s+/i.test(l));
    const last = steps[steps.length - 1];
    return this.suggestFromHtml(html, last);
  }
}

function attr(openTag: string, name: string): string | undefined {
  const re = new RegExp(`${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i');
  const m = openTag.match(re);
  if (!m) return undefined;
  return (m[2] ?? m[3] ?? m[4] ?? '').trim() || undefined;
}

function stripTags(s: string): string {
  return s.replace(/<[^>]+>/g, ' ');
}

function escapeQuotes(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

function cssEscapeId(id: string): string {
  return id.replace(/([^a-zA-Z0-9_-])/g, '\\$1');
}

function byConfidence(a: LocatorCandidate, b: LocatorCandidate): number {
  const rank = (c: LocatorCandidate) => (c.confidence === 'high' ? 0 : c.confidence === 'medium' ? 1 : 2);
  return rank(a) - rank(b);
}

function dedupeCandidates(items: LocatorCandidate[]): LocatorCandidate[] {
  const seen = new Set<string>();
  const out: LocatorCandidate[] = [];
  for (const c of items) {
    const key = `${c.kind}:${c.selector}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(c);
  }
  return out;
}

function matchesHint(c: LocatorCandidate, hint: string): boolean {
  const s = `${c.selector} ${c.note || ''}`.toLowerCase();
  const tokens = hint.split(/\s+/).filter((t) => t.length > 3);
  if (tokens.length === 0) return false;
  return tokens.some((t) => s.includes(t));
}
