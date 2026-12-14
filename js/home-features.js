function getDailyChallengeArtist() {
    const now = new Date();
    const dateKey = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, '0'),
        String(now.getDate()).padStart(2, '0')
    ].join('-');
    const dailyIndex = Array.from(dateKey).reduce(
        (hash, character) => (hash * 31 + character.charCodeAt(0)) >>> 0,
        0
    ) % mockArtists.length;

    return mockArtists[dailyIndex];
}

function getLocalDateKey(date = new Date()) {
    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0')
    ].join('-');
}

function updateDailyChallengeStatus() {
    const status = document.getElementById('dailyChallengeStatus');
    const today = getLocalDateKey();
    const lastDate = localStorage.getItem('gts_daily_last_date');
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const storedStreak = Number(localStorage.getItem('gts_daily_streak')) || 0;
    const currentStreak = lastDate === today || lastDate === getLocalDateKey(yesterday)
        ? storedStreak
        : 0;

    if (lastDate === today) {
        const score = Number(localStorage.getItem('gts_daily_today_score')) || 0;
        status.textContent = `🔥 Streak: ${currentStreak} วัน • ✅ เคลียร์แล้ววันนี้ • ${score} คะแนน`;
    } else {
        status.textContent = `🔥 Streak: ${currentStreak} วัน • 🎯 พร้อมท้าทายวันนี้`;
    }
}

function openArtistGame(artist, mode) {
    const query = new URLSearchParams({ artist: artist.id });
    if (mode) query.set('mode', mode);
    window.location.assign(`game.html?${query.toString()}`);
}

function makeFeatureCardInteractive(card, action) {
    card.addEventListener('click', action);
    card.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            action();
        }
    });
}

updateDailyChallengeStatus();

makeFeatureCardInteractive(
    document.getElementById('dailyChallengeCard'),
    () => openArtistGame(getDailyChallengeArtist(), 'daily')
);

makeFeatureCardInteractive(
    document.getElementById('randomArtistCard'),
    () => window.location.assign('game.html?mode=random')
);

makeFeatureCardInteractive(
    document.getElementById('hallOfFameCard'),
    () => window.location.assign('leaderboard.html')
);
