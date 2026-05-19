import { test, expect, type Page } from '@playwright/test';

// Helper: log in with valid credentials
async function login(page: Page) {
  await page.goto('/');
  await page.locator('#username').fill('admin');
  await page.locator('#password').fill('password123');
  await page.locator('#login-btn').click();
  await expect(page.locator('#checker-page')).toBeVisible();
}

// Smoke test 1: full happy path (real Nominatim network call)

test('login then search a valid NZ address shows results', async ({ page }) => {
  await login(page);
  await page.locator('#address-input').fill('1 Queen Street, Auckland');
  // Real Nominatim call - allow up to 12s
  await expect(page.locator('#results-list li').first()).toBeVisible({ timeout: 12_000 });
});

// Smoke test 2: offline - shows error message (real browser network state)

test('going offline while searching shows the offline error message', async ({ page, context }) => {
  await login(page);

  // Cut the network - navigator.onLine becomes false in the page
  await context.setOffline(true);

  await page.locator('#address-input').fill('1 Queen Street, Auckland');

  await expect(page.locator('#api-error')).toBeVisible({ timeout: 5_000 });
  await expect(page.locator('#api-error')).toContainText('offline');
});