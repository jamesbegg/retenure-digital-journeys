import { expect, test } from '@playwright/test';
import { open } from './fixtures/checks';

for (const width of [390, 1280]) {
  test(`FactCard stacks each row at ${width} px: a bold label, the value under it`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await open(page, '/gallery/fact-card');
    const rows = page.locator('ret-fact-card .row');
    expect(await rows.count()).toBeGreaterThan(0);

    const layouts = await rows.evaluateAll((elements) =>
      elements.map((row) => {
        const label = row.querySelector('dt')!;
        const value = row.querySelector('dd')!;
        return {
          labelBottom: label.getBoundingClientRect().bottom,
          valueTop: value.getBoundingClientRect().top,
          labelLeft: label.getBoundingClientRect().left,
          valueLeft: value.getBoundingClientRect().left,
          labelWeight: Number(getComputedStyle(label).fontWeight),
          valueWeight: Number(getComputedStyle(value).fontWeight),
        };
      }),
    );
    for (const row of layouts) {
      expect(row.valueTop).toBeGreaterThanOrEqual(row.labelBottom - 1);
      expect(Math.abs(row.valueLeft - row.labelLeft)).toBeLessThanOrEqual(1);
      expect(row.labelWeight).toBeGreaterThanOrEqual(600);
      expect(row.valueWeight).toBeLessThan(600);
    }
  });
}
