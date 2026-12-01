import { expect, test } from '@playwright/test';
import { DatabaseSync } from 'node:sqlite';

function savedTitles() {
  const db = new DatabaseSync(process.env.FSDA_NEXT_LAB_DB, { readOnly: true });
  try {
    return db.prepare('SELECT title FROM courses ORDER BY id').all().map(row => row.title);
  } finally {
    db.close();
  }
}

test('the Server Action persists only authorized and valid submissions', async ({ page, context, baseURL }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Course catalogue' })).toBeVisible();
  const before = savedTitles();
  const input = page.getByLabel('Course title');
  const submit = page.getByRole('button', { name: 'Create course' });
  const status = page.getByRole('status');

  await input.fill('Node.js');
  await submit.click();
  await expect(status).toHaveText('Only an admin can create courses.');
  expect(savedTitles()).toEqual(before);

  await context.addCookies([{ name: 'fsda_lab_session', value: process.env.FSDA_NEXT_LAB_ADMIN_SESSION, url: baseURL }]);
  await input.fill(' ');
  await submit.click();
  await expect(status).toHaveText('Enter a title between 2 and 120 characters.');
  expect(savedTitles()).toEqual(before);

  await input.fill('Practical SQL');
  await submit.click();
  await expect(status).toHaveText('Course created.');
  await expect(page.getByText('Practical SQL', { exact: true }).last()).toBeVisible();
  expect(savedTitles()).toEqual([...before, 'Practical SQL']);
});
