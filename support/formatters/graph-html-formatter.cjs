'use strict';

const { Formatter } = require('@cucumber/cucumber');
const messages = require('@cucumber/messages');

/**
 * Custom HTML report: bar chart of failures by Feature + table of failed user scenarios.
 * Writes to the file stream Cucumber opens for this formatter (no extra fs path).
 */
class GraphHtmlFormatter extends Formatter {
  constructor(options) {
    super(options);
    this.done = false;
    options.eventBroadcaster.on('envelope', (envelope) => {
      if (envelope.testRunFinished && !this.done) {
        this.done = true;
        this.writeReport();
      }
    });
  }

  writeReport() {
    const attempts = this.eventDataCollector.getTestCaseAttempts();
    const rows = attempts.map((a) => {
      const featureName = a.gherkinDocument?.feature?.name || a.pickle.uri;
      const scenario = a.pickle.name;
      const status = a.worstTestStepResult?.status ?? messages.TestStepResultStatus.UNKNOWN;
      const passed = status === messages.TestStepResultStatus.PASSED;
      const message = !passed ? String(a.worstTestStepResult?.message || '') : '';
      return { featureName, scenario, passed, status: messages.TestStepResultStatus[status], message };
    });

    const failed = rows.filter((r) => !r.passed);
    const byFeature = new Map();
    for (const r of failed) {
      byFeature.set(r.featureName, (byFeature.get(r.featureName) || 0) + 1);
    }

    const features = [...byFeature.keys()];
    const counts = features.map((f) => byFeature.get(f));
    const max = Math.max(1, ...counts, 0);

    const bars = features
      .map((f, i) => {
        const h = Math.round((counts[i] / max) * 180);
        const x = 40 + i * 90;
        return `<rect x="${x}" y="${220 - h}" width="56" height="${h}" fill="#c0392b" rx="4"/><text x="${
          x + 28
        }" y="235" text-anchor="middle" font-size="11" fill="#333">${escapeXml(trunc(f, 14))}</text><text x="${
          x + 28
        }" y="250" text-anchor="middle" font-size="11" fill="#555">${counts[i]}</text>`;
      })
      .join('');

    const failedRows = failed
      .map(
        (r) =>
          `<tr><td>${escapeXml(r.featureName)}</td><td>${escapeXml(r.scenario)}</td><td>${escapeXml(
            r.status,
          )}</td><td class="msg">${escapeXml(trunc(r.message, 500))}</td></tr>`,
      )
      .join('');

    const passedN = rows.filter((r) => r.passed).length;
    const failedN = failed.length;

    const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"/><title>Healthcare BDD — Graph Report</title>
<style>
body{font-family:system-ui,sans-serif;margin:24px;background:#f7f9fb;color:#222;}
h1{font-size:1.25rem;}
.summary{display:flex;gap:16px;margin:16px 0;}
.pill{padding:8px 14px;border-radius:999px;background:#fff;border:1px solid #ddd;}
.fail{color:#922b21;font-weight:600;}
.ok{color:#1e8449;font-weight:600;}
table{border-collapse:collapse;width:100%;background:#fff;}
th,td{border:1px solid #e0e0e0;padding:8px;text-align:left;vertical-align:top;}
th{background:#eef2f7;}
.msg{white-space:pre-wrap;font-size:0.85rem;}
.chart{background:#fff;border:1px solid #ddd;padding:16px;margin:16px 0;}
</style></head><body>
<h1>Execution summary</h1>
<div class="summary">
  <div class="pill ok">Passed: ${passedN}</div>
  <div class="pill fail">Failed scenarios: ${failedN}</div>
</div>
<h2>Failures by feature</h2>
<div class="chart">
<svg width="${Math.max(400, features.length * 90 + 40)}" height="260" role="img" aria-label="Failures by feature">
<text x="8" y="20" font-size="14" fill="#333">Failed scenario count per feature</text>
${bars || '<text x="40" y="120" fill="#777">No failures</text>'}
</svg>
</div>
<h2>Failed user scenarios</h2>
<table><thead><tr><th>Feature</th><th>Scenario</th><th>Status</th><th>Detail</th></tr></thead>
<tbody>${failedRows || '<tr><td colspan="4">None</td></tr>'}</tbody></table>
</body></html>`;

    this.stream.write(html);
  }
}

function escapeXml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function trunc(s, n) {
  const t = String(s);
  return t.length <= n ? t : t.slice(0, n) + '…';
}

module.exports = GraphHtmlFormatter;
