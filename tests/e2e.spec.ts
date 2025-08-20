import { test, expect } from '@playwright/test';

test('homepage loads and chat responds', async ({ page }) => {
  await page.goto('/');
  // Wait for chat input
  const input = page.locator('input[placeholder="Užduok klausimą apie BIT kursus..."]');
  await expect(input).toBeVisible();
  // Send a question
  await input.fill('Kas yra Python kursai?');
  await input.press('Enter');
  // Wait for response bubble
  const response = page.locator('.chat-bubble-bot');
  await expect(response).toBeVisible({ timeout: 10000 });
});

test('competency test can be started', async ({ page }) => {
  await page.goto('/');
  const startButton = page.getByRole('button', { name: 'Pradėti kompetencijų testą' });
  await expect(startButton).toBeVisible();
  await startButton.click();
  // Expect first question to appear
  await expect(page.locator('label:has-text("Kiek metų programavimo patirties")')).toBeVisible();
});
