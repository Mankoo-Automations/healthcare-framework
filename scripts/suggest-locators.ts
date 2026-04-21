/**
 * CLI: suggest Playwright-friendly locators from saved HTML + optional feature snippet.
 * Usage:
 *   npx ts-node --transpile-only scripts/suggest-locators.ts path/to/snippet.html path/to/scenario.feature
 */
import * as fs from 'fs';
import * as path from 'path';
import { HtmlLocatorSuggestionEngine } from '../src/locators/HtmlLocatorSuggestionEngine';

function main() {
  const htmlPath = process.argv[2];
  const featurePath = process.argv[3];
  if (!htmlPath) {
    console.error('Usage: suggest-locators <file.html> [feature.feature]');
    process.exit(1);
  }
  const html = fs.readFileSync(path.resolve(htmlPath), 'utf8');
  const featureText = featurePath ? fs.readFileSync(path.resolve(featurePath), 'utf8') : '';
  const engine = new HtmlLocatorSuggestionEngine();
  const suggestions = featureText
    ? engine.suggestFromFeatureAndHtml(featureText, html)
    : engine.suggestFromHtml(html);
  console.log(JSON.stringify(suggestions, null, 2));
}

main();
