import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

const fixture = await readFile(new URL('./browser.html', import.meta.url), 'utf8');

test('keyboard enrollment and visible focus', async ({ page }) => {
  await page.setContent(fixture);
  await page.keyboard.press('Tab');
  const course = page.getByLabel('Course');
  await expect(course).toBeFocused();
  await expect(course).toHaveCSS('outline-width', '3px');
  await course.selectOption('SQL');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Enroll' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Enrolled: SQL');
});

test('responsive layout at 375px and 900px', async ({ page }) => {
  await page.setContent(fixture);
  const form = page.locator('form');
  await page.setViewportSize({ width: 375, height: 600 });
  await expect(form).toHaveCSS('flex-direction', 'column');
  await page.setViewportSize({ width: 900, height: 600 });
  await expect(form).toHaveCSS('flex-direction', 'row');
});
