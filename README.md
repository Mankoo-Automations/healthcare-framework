# Healthcare BDD automation framework

Plain-English **Cucumber** scenarios with **Playwright**, shared **Excel** test data, optional **Maildrop** OTP helpers, and an HTML report with failure summaries.

## Quick start

```bash
# Use the same name you give the repo on GitHub (example: healthcare-framework)
git clone https://github.com/Mankoo-Automations/<your-repo-name>.git
cd <your-repo-name>
cp .env.example .env   # edit BASE_URL and credentials
npm install
npm run playwright:install
npm run prepare:test-data
npm test
```

Open **`reports/custom-graph-report.html`** after a run. Full team instructions: **[TEAM_GUIDE.md](./TEAM_GUIDE.md)**. Allowed steps: **[STEPS.md](./STEPS.md)** (run `npm run steps:list` to refresh).

## Repository

Maintained by **[Mankoo-Automations](https://github.com/Mankoo-Automations)**.

## Security

- Run `npm audit` after dependency changes; CI uses high-severity gates.
- Do not commit `.env` or real PHI. Maildrop is for **non-PHI** disposable email only.

## License

[MIT](./LICENSE)
