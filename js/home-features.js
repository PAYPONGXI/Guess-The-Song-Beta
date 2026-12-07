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

function openArtistGame(artist) {
    window.location.assign(`game.html?artist=${encodeURIComponent(artist.id)}`);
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

makeFeatureCardInteractive(
    document.getElementById('dailyChallengeCard'),
    () => openArtistGame(getDailyChallengeArtist())
);

makeFeatureCardInteractive(
    document.getElementById('randomArtistCard'),
    () => openArtistGame(mockArtists[Math.floor(Math.random() * mockArtists.length)])
);

makeFeatureCardInteractive(
    document.getElementById('hallOfFameCard'),
    () => window.location.assign('leaderboard.html')
);
