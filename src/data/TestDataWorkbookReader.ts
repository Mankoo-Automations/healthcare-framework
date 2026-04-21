import * as fs from 'fs';
import * as path from 'path';
import ExcelJS from 'exceljs';

export type TestPolarity = 'positive' | 'negative';

export interface ScenarioRow {
  scenarioId: string;
  description: string;
  field: string;
  value: string;
  expected: string;
  notes?: string;
}

/**
 * Reads positive/negative cases from a shared Excel workbook.
 * Expected sheets: "Positive", "Negative" (configurable).
 */
export class TestDataWorkbookReader {
  constructor(private readonly workbookPath: string) {}

  async loadSheet(polarity: TestPolarity): Promise<ScenarioRow[]> {
    const absolute = path.resolve(this.workbookPath);
    if (!fs.existsSync(absolute)) {
      throw new Error(`Test data workbook not found: ${absolute}`);
    }

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(absolute);

    const sheetName = polarity === 'positive' ? 'Positive' : 'Negative';
    const sheet = workbook.getWorksheet(sheetName);
    if (!sheet) {
      throw new Error(`Worksheet "${sheetName}" missing in ${absolute}`);
    }

    const rows: ScenarioRow[] = [];
    sheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return;
      const scenarioId = String(row.getCell(1).value ?? '').trim();
      if (!scenarioId) return;
      rows.push({
        scenarioId,
        description: String(row.getCell(2).value ?? '').trim(),
        field: String(row.getCell(3).value ?? '').trim(),
        value: String(row.getCell(4).value ?? '').trim(),
        expected: String(row.getCell(5).value ?? '').trim(),
        notes: String(row.getCell(6).value ?? '').trim() || undefined,
      });
    });

    return rows;
  }

  async findByScenarioId(polarity: TestPolarity, scenarioId: string): Promise<ScenarioRow | undefined> {
    const all = await this.loadSheet(polarity);
    return all.find((r) => r.scenarioId === scenarioId);
  }
}
