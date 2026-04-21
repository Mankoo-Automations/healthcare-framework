/**
 * Cucumber settings (profiles).
 * - default: normal run; skips @integration / @maildrop unless RUN_INTEGRATION=true
 * - smoke: only @smoke (still skips integration tags unless RUN_INTEGRATION=true)
 * - parallel: same as default + worker processes (CUCUMBER_PARALLEL)
 *
 * Retries: set CUCUMBER_RETRY=1 (or higher). Optional: CUCUMBER_RETRY_TAG_FILTER=@flaky
 * Team overview: TEAM_GUIDE.md
 */
const path = require('path');
const graphFormatter = path.join(__dirname, 'support', 'formatters', 'graph-html-formatter.cjs');

const integration = process.env.RUN_INTEGRATION === 'true';
const parallelWorkers = parseInt(process.env.CUCUMBER_PARALLEL || '4', 10);

const retry = parseInt(process.env.CUCUMBER_RETRY || '0', 10);
const retryTagFilter = (process.env.CUCUMBER_RETRY_TAG_FILTER || '').trim();

function tagExpression(extra) {
  const parts = [];
  if (!integration) {
    parts.push('not @integration');
    parts.push('not @maildrop');
  }
  if (extra) {
    parts.push(extra.startsWith('@') ? extra : `@${extra}`);
  }
  return parts.length ? { tags: parts.join(' and ') } : {};
}

function profileBase(extraTag) {
  const retryOpts =
    retry > 0
      ? {
          retry,
          ...(retryTagFilter ? { retryTagFilter } : {}),
        }
      : {};

  return {
    requireModule: ['ts-node/register/transpile-only'],
    require: ['support/**/*.ts', 'step_definitions/**/*.ts'],
    format: ['progress-bar', `${graphFormatter}:reports/custom-graph-report.html`],
    paths: ['features/**/*.feature'],
    ...retryOpts,
    ...tagExpression(extraTag),
  };
}

module.exports = {
  default: profileBase(null),
  smoke: profileBase('@smoke'),
  parallel: {
    ...profileBase(null),
    parallel: Number.isFinite(parallelWorkers) && parallelWorkers > 0 ? parallelWorkers : 4,
  },
};
