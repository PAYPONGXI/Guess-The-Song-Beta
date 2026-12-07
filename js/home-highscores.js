(function () {
    var leaderboardKey = 'gts_highscores_all';
    var list = document.getElementById('highScoresList');
    var clearButton = document.getElementById('clearHighScoresBtn');

    if (!list || !clearButton) return;

    function readLeaderboard() {
        try {
            var saved = localStorage.getItem(leaderboardKey);
            var leaderboard = saved ? JSON.parse(saved) : [];
            if (!Array.isArray(leaderboard)) {
                throw new Error('Saved leaderboard data must be an array');
            }
            return leaderboard;
        } catch (error) {
            console.error('Unable to read the high score leaderboard:', error);
            return [];
        }
    }

    function createAvatar(artist) {
        function createFallback() {
            var fallback = document.createElement('span');
            fallback.className = 'high-score-avatar high-score-avatar-fallback';
            fallback.setAttribute('aria-hidden', 'true');
            fallback.textContent = ((artist && artist.name) || '?').charAt(0).toUpperCase();
            return fallback;
        }

        if (!artist || !artist.image) {
            return createFallback();
        }

        var avatar = document.createElement('img');
        avatar.className = 'high-score-avatar';
        avatar.alt = '';
        avatar.src = artist.image;
        avatar.addEventListener('error', function () {
            avatar.replaceWith(createFallback());
        }, { once: true });

        return avatar;
    }

    function renderLeaderboard() {
        var entries = readLeaderboard()
            .filter(function (entry) {
                return entry && Number.isFinite(Number(entry.score));
            })
            .sort(function (a, b) {
                return Number(b.score) - Number(a.score);
            })
            .slice(0, 10);

        list.replaceChildren();

        if (entries.length === 0) {
            var emptyMessage = document.createElement('p');
            emptyMessage.className = 'high-scores-empty';
            emptyMessage.textContent = 'ยังไม่มีประวัติคะแนน ลองเล่นเกมเพื่อบันทึกคะแนนสูงสุดของคุณ!';
            list.appendChild(emptyMessage);
            return;
        }

        var artists = typeof mockArtists !== 'undefined' && Array.isArray(mockArtists) ? mockArtists : [];
        entries.forEach(function (entry, index) {
            var artist = artists.find(function (item) {
                return item.id === entry.artistId;
            });
            var row = document.createElement('div');
            var rank = document.createElement('span');
            var artistInfo = document.createElement('div');
            var artistName = document.createElement('span');
            var level = document.createElement('span');
            var score = document.createElement('span');

            row.className = 'high-score-row';
            rank.className = 'high-score-rank high-score-rank-' + (index + 1);
            rank.textContent = '#' + (index + 1);
            artistInfo.className = 'high-score-artist';
            artistName.className = 'high-score-artist-name';
            artistName.textContent = entry.artistName || (artist && artist.name) || 'Unknown Artist';
            level.className = 'high-score-level';
            level.textContent = 'Level ' + (Number(entry.level) || 1);
            score.className = 'high-score-points';
            score.textContent = Number(entry.score).toLocaleString() + ' pts';

            artistInfo.appendChild(createAvatar(artist));
            artistInfo.appendChild(artistName);
            row.appendChild(rank);
            row.appendChild(artistInfo);
            row.appendChild(level);
            row.appendChild(score);
            list.appendChild(row);
        });
    }

    document.querySelectorAll('[data-modal-target="highScoresModal"]').forEach(function (link) {
        link.addEventListener('click', renderLeaderboard);
    });

    clearButton.addEventListener('click', function () {
        try {
            localStorage.removeItem(leaderboardKey);
            Object.keys(localStorage).forEach(function (key) {
                if (key.indexOf('gts_highscore_') === 0) {
                    localStorage.removeItem(key);
                }
            });
            renderLeaderboard();
        } catch (error) {
            console.error('Unable to clear saved high scores:', error);
        }
    });

    renderLeaderboard();
}());
