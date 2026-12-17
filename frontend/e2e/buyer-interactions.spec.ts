import { test, expect } from '@playwright/test';
import { createUniqueUser, registerViaUi } from './helpers/test-helpers';

test.describe('Buyer Interactions: Favorites, Comments & Messaging', () => {
  test('buyer can favorite a listing, see it in Favorilerim after reload, and remove it', async ({
    page,
  }) => {
    const buyer = createUniqueUser('buyer-fav');
    await registerViaUi(page, buyer);

    // Go to homepage and favorite the first active listing
    await page.goto('/');
    const firstCard = page.locator('article').first();
    await expect(firstCard).toBeVisible({ timeout: 15_000 });
    const listingTitle = (await firstCard.locator('h3').innerText()).trim();

    const favButton = firstCard.getByRole('button', { name: 'Favorilere ekle' });
    await expect(favButton).toBeVisible();
    await favButton.click();
    await expect(
      firstCard.getByRole('button', { name: 'Favorilerden çıkar' })
    ).toBeVisible({ timeout: 10_000 });

    // Navigate to /panel -> Favorilerim and verify listing is saved
    await page.goto('/panel');
    await page.getByRole('button', { name: /Favorilerim/i }).first().click();
    await expect(page.getByText(listingTitle).first()).toBeVisible({ timeout: 15_000 });

    // Reload and verify persistence from backend DB
    await page.reload();
    await page.getByRole('button', { name: /Favorilerim/i }).first().click();
    await expect(page.getByText(listingTitle).first()).toBeVisible({ timeout: 15_000 });

    // Clean up: unfavorite from homepage
    await page.goto('/');
    const cardAgain = page.locator('article').filter({ hasText: listingTitle }).first();
    await cardAgain.getByRole('button', { name: 'Favorilerden çıkar' }).click();
    await expect(
      cardAgain.getByRole('button', { name: 'Favorilere ekle' })
    ).toBeVisible({ timeout: 10_000 });
  });

  test('buyer can post a comment and send a message to the seller on an active listing', async ({
    page,
  }) => {
    const buyer = createUniqueUser('buyer-msg');
    await registerViaUi(page, buyer);

    await page.goto('/');
    const firstCard = page.locator('article').first();
    await expect(firstCard).toBeVisible({ timeout: 15_000 });
    await firstCard.locator('h3').click();
    await expect(page).toHaveURL(/\/listing\/\d+/);

    // 1. Post a comment on the listing
    const uniqueComment = `E2E test yorumu ${Date.now()}`;
    const commentBox = page.locator('textarea').first();
    await expect(commentBox).toBeVisible({ timeout: 15_000 });
    await commentBox.fill(uniqueComment);
    await page.getByRole('button', { name: 'Gönder', exact: true }).click();
    await expect(page.getByText(uniqueComment)).toBeVisible({ timeout: 15_000 });

    // 2. Send a message to the seller via MESAJ GÖNDER modal
    const uniqueMessage = `Merhaba, ilan hala güncel mi? (${Date.now()})`;
    await page.getByRole('button', { name: /MESAJ GÖNDER/i }).click();
    const modalTextarea = page.getByPlaceholder('Mesajınızı yazın...');
    await expect(modalTextarea).toBeVisible();
    await modalTextarea.fill(uniqueMessage);
    await page.getByRole('button', { name: /MESAJI GÖNDER/i }).click();
    await expect(modalTextarea).toBeHidden({ timeout: 15_000 });

    // 3. Verify thread shows up in buyer's /panel -> Mesajlarım
    await page.goto('/panel');
    await page.getByRole('button', { name: /Mesajlarım/i }).first().click();
    await expect(page.getByText(uniqueMessage).first()).toBeVisible({ timeout: 15_000 });
  });
});
