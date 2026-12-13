const { test, expect } = require('@playwright/test');

test('Thai music page supports genre and artist search', async ({ page }) => {
  await page.goto('/thai-pop.html');

  await expect(page.locator('#genreGrid')).toBeVisible();
  await expect(page.locator('.genre-card')).toHaveCount(5);
  await page.locator('#artistSearch').fill('Rock');
  await expect(page.locator('.genre-card')).toHaveCount(1);
  await expect(page.locator('.genre-card')).toHaveAttribute('data-genre', 'Thai Rock');

  await page.locator('.genre-card-main').click();
  await expect(page.locator('#artistResultsTitle')).toHaveText('Artists in Thai Rock');
  await expect(page.locator('#artistsGrid .artist-card')).toHaveCount(15);
  await expect(page.locator('#artistsGrid .artist-card')).toHaveAttribute('href', 'game.html?artist=bodyslam');

  await page.locator('#artistSearch').fill('xxx');
  await expect(page.locator('#artistsGrid .artist-card[href="game.html?artist=xxxtentacion"]')).toHaveCount(0);

  await page.locator('#backToGenres').click();
  await page.locator('#artistSearch').fill('LISA');
  await expect(page.locator('#artistsGrid .artist-card')).toHaveAttribute('href', 'game.html?artist=lisa');
  await expect(page.locator('.back-to-home')).toHaveAttribute('href', 'index.html');
});

test('Thai artist search uses Thai iTunes results and excludes global artists', async ({ page }) => {
  const deezerSearchQueries = [];
  const itunesSearchUrls = [];

  await page.route('https://api.deezer.com/**', async route => {
    deezerSearchQueries.push(new URL(route.request().url()).searchParams.get('q'));
    await route.abort();
  });
  await page.route('https://itunes.apple.com/search?**', async route => {
    const url = new URL(route.request().url());
    const callback = url.searchParams.get('callback');
    const results = url.searchParams.get('entity') === 'musicArtist'
      ? [
          { artistId: 1, artistName: 'Black Sabbath', primaryGenreName: 'Metal' },
          { artistId: 2, artistName: 'Black Thai Artist', primaryGenreName: 'Thai Pop' }
        ]
      : [];
    if (url.searchParams.get('entity') === 'musicArtist') itunesSearchUrls.push(url);
    await route.fulfill({
      contentType: 'application/javascript',
      body: `${callback}(${JSON.stringify({ results })})`
    });
  });

  await page.goto('/thai-pop.html');
  await expect(page.locator('#genreGrid')).toBeVisible();
  await page.locator('#artistSearch').fill('b');
  await page.waitForTimeout(500);
  expect(itunesSearchUrls).toHaveLength(0);

  await page.locator('#artistSearch').fill('black');
  await expect(page.locator('#artistsGrid .artist-card')).toHaveCount(1);
  await expect(page.locator('#artistsGrid .artist-card')).toContainText('Black Thai Artist');

  expect(deezerSearchQueries).not.toContain('black');
  expect(itunesSearchUrls).toHaveLength(1);
  expect(itunesSearchUrls[0].searchParams.get('country')).toBe('TH');
  expect(itunesSearchUrls[0].searchParams.get('entity')).toBe('musicArtist');
  expect(itunesSearchUrls[0].searchParams.get('limit')).toBe('15');
});

test('curated artists have exact genre IDs and normalized names deduplicate', async ({ page }) => {
  await page.goto('/thai-pop.html');
  await expect(page.locator('#genreGrid')).toBeVisible();

  const curated = await page.evaluate(() => {
    const genreIds = [
      'hip-hop', 'emo-rap', 'pop', 'r-b', 'rock', 'metal', 'grunge',
      'thai-pop', 'thai-rock', 'thai-hip-hop', 'thai-r-b', 'thai-indie'
    ];
    const artistsByGenre = Object.fromEntries(genreIds.map(id => [
      id,
      mockArtists
        .filter(artist => artist.subGenreIds.includes(id))
        .map(artist => artist.name.toLocaleLowerCase())
    ]));

    return {
      artistsByGenre,
      deduplicatedNames: deduplicateArtists([
        { name: 'BamBam' },
        { name: 'BamBam (GOT7)' },
        { name: 'BAMBAM!' }
      ]).map(artist => artist.name)
    };
  });

  Object.values(curated.artistsByGenre).forEach(artists => {
    expect(artists.length).toBeGreaterThanOrEqual(12);
    expect(artists.length).toBeLessThanOrEqual(15);
  });
  expect(new Set(
    Object.values(curated.artistsByGenre).map(artists => [...artists].sort().join('|'))
  ).size).toBe(Object.keys(curated.artistsByGenre).length);
  expect(curated.artistsByGenre['emo-rap']).toEqual(expect.arrayContaining([
    'xxxtentacion', 'juice wrld', 'lil peep', 'trippie redd'
  ]));
  expect(curated.artistsByGenre.grunge).toEqual(expect.arrayContaining([
    'nirvana', 'pearl jam', 'soundgarden'
  ]));
  expect(curated.deduplicatedNames).toEqual(['BamBam']);
});

test('international genres render only their curated artists', async ({ page }) => {
  await page.goto('/international.html');
  await expect(page.locator('#genreGrid')).toBeVisible();

  await page.locator('.genre-card[data-genre-id="emo-rap"] .genre-card-main').click();
  const emoRapArtists = await page.locator('#artistsGrid .artist-name').allTextContents();
  expect(emoRapArtists).toHaveLength(15);
  expect(emoRapArtists).toEqual(expect.arrayContaining([
    'XXXTENTACION', 'Juice WRLD', 'Lil Peep', 'Trippie Redd'
  ]));
  expect(emoRapArtists).not.toContain('Coldplay');

  await page.locator('#backToGenres').click();
  await page.locator('.genre-card[data-genre-id="grunge"] .genre-card-main').click();
  const grungeArtists = await page.locator('#artistsGrid .artist-name').allTextContents();
  expect(grungeArtists).toHaveLength(13);
  expect(grungeArtists).toEqual(expect.arrayContaining([
    'Nirvana', 'Pearl Jam', 'Soundgarden'
  ]));
});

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
  await page.locator('.genre-card[data-genre="Thai Pop"] .genre-card-main').click();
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
