/**
 * Creates test-data/healthcare-test-data.xlsx with Positive / Negative sheets.
 */
import * as fs from 'fs';
import * as path from 'path';
import ExcelJS from 'exceljs';

async function main() {
  const out = path.join(process.cwd(), 'test-data', 'healthcare-test-data.xlsx');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const wb = new ExcelJS.Workbook();

  const positive = wb.addWorksheet('Positive');
  positive.addRow(['ScenarioId', 'Description', 'Field', 'Value', 'Expected', 'Notes']);
  positive.addRow([
    'POS-LOGIN-001',
    'Sample row (change for your app)',
    'username',
    'valid.user',
    'Example Domain',
    'Expected text must exist on the page after opening BASE_URL',
  ]);

  const negative = wb.addWorksheet('Negative');
  negative.addRow(['ScenarioId', 'Description', 'Field', 'Value', 'Expected', 'Notes']);
  negative.addRow([
    'NEG-LOGIN-001',
    'Wrong password',
    'password',
    'WrongPass!',
    'Inline error',
    '',
  ]);

  await wb.xlsx.writeFile(out);
  console.log('Wrote', out);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
