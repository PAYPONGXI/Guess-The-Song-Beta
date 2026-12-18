const { test, expect } = require('@playwright/test');

async function openMiniGame(page, href) {
  await page.goto('/modes.html');
  await page.locator(`.category-card-link[href="${href}"]`).click();
}

function collectPageErrors(page) {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  return pageErrors;
}

test('Listening Challenge completes all 10 rounds without uncaught errors', async ({ page }) => {
  const pageErrors = collectPageErrors(page);

  await openMiniGame(page, 'listening.html');
  await expect(page.locator('#questionScreen')).toBeVisible();

  for (let round = 0; round < 10; round += 1) {
    if (round === 0) {
      await page.locator('#speakerButton').click();
    }

    await page.locator('#options .option-card').first().click();
    await expect(page.locator('#checkButton')).toBeEnabled();
    await page.locator('#checkButton').click();

    await expect(page.locator('#feedback')).toBeVisible();
    await page.locator('#continueButton').click();
  }

  await expect(page.locator('#endScreen')).toBeVisible();
  await expect(page.locator('#finalScore')).toHaveText(/^\d+ \/ 10$/);
  expect(pageErrors, 'uncaught page errors').toEqual([]);
});

test('Lyric Twin Check completes all 10 rounds without uncaught errors', async ({ page }) => {
  const pageErrors = collectPageErrors(page);

  await openMiniGame(page, 'lyric-twin.html');
  await expect(page.locator('#questionScreen')).toBeVisible();

  for (let round = 0; round < 10; round += 1) {
    if (round === 0) {
      await page.locator('#deckA').click();
      await page.locator('#deckB').click();
    }

    await page.locator('#options [data-answer="same"]').click();
    await expect(page.locator('#checkButton')).toBeEnabled();
    await page.locator('#checkButton').click();

    await expect(page.locator('#feedback')).toBeVisible();
    await page.locator('#continueButton').click();
  }

  await expect(page.locator('#endScreen')).toBeVisible();
  await expect(page.locator('#finalScore')).toHaveText(/^\d+ \/ 10$/);
  expect(pageErrors, 'uncaught page errors').toEqual([]);
});

test('Sound Duel updates score and combo without uncaught errors', async ({ page }) => {
  const pageErrors = collectPageErrors(page);

  await openMiniGame(page, 'sound-duel.html');
  await expect(page.locator('#gameScreen')).toBeVisible();

  await page.locator('#audioA').click();
  await page.locator('#audioB').click();

  const answerButtons = page.locator('.answer-button');
  const scoreValue = page.locator('#scoreValue');
  const comboValue = page.locator('#comboValue');
  let answeredQuestions = 0;
  let observedScoringUpdate = false;

  while (answeredQuestions < 10 && (!observedScoringUpdate || answeredQuestions < 3)) {
    await expect(answerButtons.first()).toBeEnabled();
    const previousScore = Number(await scoreValue.textContent());
    const selectedAnswer = answerButtons.nth(answeredQuestions % 2);

    await selectedAnswer.click();
    answeredQuestions += 1;

    const wasCorrect = await selectedAnswer.evaluate(button => button.classList.contains('is-correct'));
    if (wasCorrect) {
      await expect.poll(async () => Number(await scoreValue.textContent())).toBeGreaterThan(previousScore);
      await expect(comboValue).toHaveText('Combo x2');
      observedScoringUpdate = true;
    }
  }

  expect(answeredQuestions).toBeGreaterThanOrEqual(3);
  expect(observedScoringUpdate, 'at least one correct answer updates score and combo').toBe(true);
  expect(pageErrors, 'uncaught page errors').toEqual([]);
});

test('Flashcard Speak & Type completes 10 cards through flip and typing without uncaught errors', async ({ page }) => {
  const pageErrors = collectPageErrors(page);

  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        getVoices() { throw new Error('speech synthesis is blocked'); },
        cancel() { throw new Error('speech synthesis is blocked'); },
        speak() { throw new Error('speech synthesis is blocked'); }
      }
    });
  });

  await openMiniGame(page, 'flashcard-speak.html');
  await expect(page.locator('#questionScreen')).toBeVisible();

  for (let card = 0; card < 10; card += 1) {
    if (card < 5) {
      await page.locator('#flipButton').click();
      await expect(page.locator('#englishAnswer')).toBeVisible();
    } else {
      await page.locator('#typeToggle').click();
      await expect(page.locator('#typeForm')).toBeVisible();
      await page.locator('#answerInput').fill('__invalid_playwright_answer__');
      await page.locator('#typeForm button[type="submit"]').click();
      await expect(page.locator('#statusMessage')).toContainText('คำตอบที่ถูกคือ');
      await expect(page.locator('#typeForm')).toBeVisible();

      const correctAnswer = (await page.locator('#statusMessage').textContent())
        .replace(/^คำตอบที่ถูกคือ\s*/, '');
      await page.locator('#answerInput').fill(correctAnswer);
      await page.locator('#typeForm button[type="submit"]').click();
      await expect(page.locator('#statusMessage')).toContainText('ถูกต้อง');
    }

    await expect(page.locator('#continueButton')).toBeVisible();
    await page.locator('#continueButton').click();
  }

  await expect(page.locator('#endScreen')).toBeVisible();
  await expect(page.locator('#finalScore')).toHaveText(/^\d+ \/ 10$/);
  expect(pageErrors, 'uncaught page errors').toEqual([]);
});

test('Songless mini-game snippet progress bar, hint, and autocomplete work without errors', async ({ page }) => {
  const pageErrors = collectPageErrors(page);

  await page.goto('/modes.html');
  await page.locator('a[href="songless.html"]').click();
  // Songless setup screen is visible initially
  await expect(page.locator('.setup-screen')).toBeVisible();

  // Select 'โหมดเสี้ยววินาที (เริ่ม 0.1 วิ)' - click the instant difficulty radio
  await page.locator('input[name="difficulty"][value="instant"]').click();
  await page.locator('#startButton').click();
  await expect(page.locator('#gameScreen')).toBeVisible();

  // Wait for snippet steps to render
  await expect(page.locator('.snippet-step')).toHaveCount(6);

  // Snippet progress bar steps should be visible
  await expect(page.locator('.snippet-step.is-current')).toBeVisible();
  // Artist hint button
  await expect(page.locator('#hintButton')).toBeVisible();
  // Guess input
  await expect(page.locator('.guess-input')).toBeVisible();

  // Trigger autocomplete guess - type and select from suggestions
  await page.locator('.guess-input').fill('xxxtentacion');
  // Wait for suggestions and select first one
  await page.locator('.suggestion').first().click();
  await page.locator('.submit-button').click();
  await expect(page.locator('.status-message')).toContainText('ถูกต้อง');

  expect(pageErrors, 'uncaught page errors').toEqual([]);
});

test('Original song modal & challenge link with banner and songbook overlay', async ({ page }) => {
  const pageErrors = collectPageErrors(page);

  await page.goto('/game.html?artist=xxxtentacion&challengeScore=10&challenger=TestFriend');
  await expect(page.locator('#challenge-banner')).toBeVisible();
  await expect(page.locator('#challenge-banner')).toContainText('TestFriend');
  await expect(page.locator('#challenge-banner')).toContainText('10');

  // #open-songbook-btn hidden before starting
  await expect(page.locator('#open-songbook-btn')).not.toBeVisible();

  await page.locator('#start-btn').click();
  await expect(page.locator('#start-btn')).toBeHidden();
  await expect(page.locator('#open-songbook-btn')).toBeVisible();

  // Open songbook overlay and verify 1 track displays cleanly
  await page.locator('#open-songbook-btn').click();
  await expect(page.locator('#songbook-overlay')).toBeVisible();
  await expect(page.locator('#songbook-overlay .songbook-track')).toHaveCount(1);

  expect(pageErrors, 'uncaught page errors').toEqual([]);
});

test('Favorite artists shelf and achievements across international.html, game.html?mode=random, profile.html', async ({ page }) => {
  const pageErrors = collectPageErrors(page);

  // Open international.html and click emo-rap sub-genre
  await page.goto('/international.html');
  await page.locator('.genre-card[data-genre-id="emo-rap"] .genre-card-main').click();
  await page.locator('.artist-card-heart').first().click(); // click favorite heart on first artist

  // Verify "❤️ ศิลปินโปรดของฉัน (My Favorites)" shelf appears immediately
  await expect(page.locator('.favorites-shelf')).toBeVisible();
  await expect(page.locator('.favorites-shelf')).toContainText('❤️ ศิลปินโปรดของฉัน');

  // Verify ❤️ ศิลปินโปรด works in game.html?mode=random
  await page.goto('/game.html?mode=random');
  await expect(page.locator('#randomFilterPills button[data-filter="favorites"]')).toBeVisible();

  // Verify profile.html renders 8 achievement badges without page errors
  // Set player name via localStorage so profile can render correctly
  await page.addInitScript(() => {
    localStorage.setItem('gts_player_name', 'TestPlayer');
  });
  await page.goto('/profile.html');
  await expect(page.locator('.achievement-badge')).toHaveCount(8);

  expect(pageErrors, 'uncaught page errors').toEqual([]);
});
