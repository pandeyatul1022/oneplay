import { test, expect } from '@playwright/test';

test.describe('OnePlay Enterprise E2E Flows', () => {
  test('loads HomePage and navigates to Trending, Shorts, and Live Hub', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/OnePlay/i);

    // Navigate to Trending
    await page.goto('/trending');
    await expect(page.getByRole('heading', { name: 'Trending' })).toBeVisible();

    // Navigate to Shorts
    await page.goto('/shorts');
    await expect(page.getByText('Upload Short')).toBeVisible();

    // Navigate to Live Hub
    await page.goto('/live');
    await expect(page.getByText('Live Streams Hub')).toBeVisible();
  });

  test('opens WatchPage and renders video title and comments', async ({ page }) => {
    await page.goto('/watch/v1');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByPlaceholder('Add a comment on OnePlay...')).toBeVisible();
  });
});
