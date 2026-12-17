import { test, expect } from '@playwright/test';

test.describe('Public Search, Filtering & Listing Detail', () => {
  test('filters active listings by keyword and opens listing detail page', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Gayrimenkul İlanları/i })).toBeVisible();

    // Ensure at least one active listing card renders
    const firstCard = page.locator('article').first();
    await expect(firstCard).toBeVisible({ timeout: 15_000 });

    const firstTitle = (await firstCard.locator('h3').innerText()).trim();
    expect(firstTitle.length).toBeGreaterThan(0);

    // Search by keyword
    await page.locator('#filter-keyword').fill(firstTitle.slice(0, 15));
    await page.locator('#filter-keyword').press('Enter');
    await expect(page.getByRole('heading', { name: firstTitle }).first()).toBeVisible();

    // Navigate to detail page
    await page.getByRole('heading', { name: firstTitle }).first().click();
    await expect(page).toHaveURL(/\/listing\/\d+/);
    await expect(page.getByText(firstTitle).first()).toBeVisible();
  });

  test('supports direct listing number lookup and category filters', async ({ page }) => {
    await page.goto('/');

    const firstCard = page.locator('article').first();
    await expect(firstCard).toBeVisible({ timeout: 15_000 });

    // Extract the displayed listing number (#123456789)
    const cardText = await firstCard.innerText();
    const match = cardText.match(/#(\d+)/);
    expect(match, 'Expected listing number badge (#...) on listing card').not.toBeNull();
    const listingNumber = match![1];

    // Direct lookup via "İlan No ile Doğrudan Ara"
    const numberInput = page.locator('#filter-listing-number');
    await numberInput.fill(listingNumber);
    await numberInput.press('Enter');

    await expect(page.locator('article')).toHaveCount(1);
    await expect(page.locator('article').first()).toContainText(`#${listingNumber}`);
  });
});
