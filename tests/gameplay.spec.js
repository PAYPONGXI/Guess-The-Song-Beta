const { test, expect } = require('@playwright/test');

test('guest can complete a music quiz', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await page.goto('/');

  await page.getByRole('button', { name: /เข้าสู่ระบบ/ }).click();
  await expect(page.locator('#authModal')).toBeVisible();
  await page.getByRole('button', { name: 'Play as Guest' }).click();
  await expect(page.locator('#authModal')).not.toBeVisible();
  await expect(page.locator('#authModalBtn')).toContainText('Guest');

  await page.locator('a.category-card-link[href="thai-pop.html"]').click();
  await expect(page.locator('#artistsGrid')).toBeVisible();
  await page.locator('#artistsGrid .artist-card[href*="artist=lisa"]').click();
  await expect(page.locator('#header-artist-name')).toHaveText('LISA');

  const startButton = page.locator('#start-btn');
  await expect(startButton).toBeEnabled({ timeout: 60_000 });
  await startButton.click();

  const gameOverScreen = page.locator('#game-over');
  const allSongsPlayedScreen = page.locator('#all-songs-played');
  const isResultVisible = async () =>
    (await gameOverScreen.isVisible()) || (await allSongsPlayedScreen.isVisible());
  let answeredRounds = 0;

  for (let round = 0; round < 15; round++) {
    const answerChoice = page.locator('#choice-grid .choice-btn').first();
    await expect.poll(async () => {
      if (await isResultVisible()) return 'result';
      if (await answerChoice.isVisible() && await answerChoice.isEnabled()) return 'answer';
      return 'waiting';
    }, { timeout: 90_000 }).not.toBe('waiting');

    if (await isResultVisible()) break;

    await answerChoice.click();
    answeredRounds++;

    const nextAfterCorrect = page.locator('#next-after-correct-btn');
    if (await nextAfterCorrect.isVisible()) {
      await nextAfterCorrect.click();
    }
  }

  await expect.poll(isResultVisible, { timeout: 90_000 }).toBe(true);
  expect(answeredRounds).toBeGreaterThan(0);
  const resultScreen = await gameOverScreen.isVisible() ? gameOverScreen : allSongsPlayedScreen;
  await expect(resultScreen.locator('.final-score')).toHaveText(/^-?\d+$/);
  expect(pageErrors).toEqual([]);
});
