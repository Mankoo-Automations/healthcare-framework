import * as path from 'path';

/**
 * Common paths and shared constants — keep step defs and services DRY.
 */
export const SharedResources = {
  projectRoot: process.cwd(),
  reportsDir: path.join(process.cwd(), 'reports'),
  testDataDir: path.join(process.cwd(), 'test-data'),
  defaultWorkbookRelative: path.join('test-data', 'healthcare-test-data.xlsx'),
} as const;
