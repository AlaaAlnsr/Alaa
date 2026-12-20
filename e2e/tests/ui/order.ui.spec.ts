import { test, expect } from '@playwright/test';

const STUDENT_ID = '202310573';

test(`user places a valid order and sees PAID (${STUDENT_ID})`, async ({ page }) => {
  await page.goto('/');

  await page.getByLabel('Customer ID').fill('C-1');
  await page.getByLabel('Quantity').fill('2');
  await page.getByLabel('Unit price').fill('30');
  await page.getByRole('button', { name: 'Place order' }).click();

  await expect(page.getByText('PAID')).toBeVisible();
});

test('user enters invalid quantity and sees error message', async ({ page }) => {
  await page.goto('/');

  await page.getByLabel('Customer ID').fill('C-1');
  await page.getByLabel('Quantity').fill('0');
  await page.getByLabel('Unit price').fill('30');
  await page.getByRole('button', { name: 'Place order' }).click();

  await expect(page.getByText('Request rejected')).toBeVisible();
});