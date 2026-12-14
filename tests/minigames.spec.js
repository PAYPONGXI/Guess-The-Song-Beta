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
