(function () {
    'use strict';

    window.recordMatchHistory = function recordMatchHistory(details) {
        var matchDetails = details || {};
        var timestamp = new Date().toISOString();
        var playerName = 'ผู้เล่นทั่วไป';
        var authMode = 'guest';
        var savedProfile = null;
        var profile = null;
        var storedPlayerName = null;
        try {
            authMode = localStorage.getItem('gts_auth_mode') || authMode;
            savedProfile = localStorage.getItem('gts_user_profile');
            storedPlayerName = localStorage.getItem('gts_player_name');
        } catch (error) {
            console.error('Unable to read player details for match history:', error);
        }
        if (savedProfile) {
            try {
                profile = JSON.parse(savedProfile);
            } catch (error) {
                console.warn('Unable to read the saved profile for match history:', error);
            }
        }
        playerName = storedPlayerName || (profile && profile.name) || playerName;

        var xpEarned = Number(matchDetails.xpEarned);
        if (!Number.isFinite(xpEarned)) {
            xpEarned = Number(matchDetails.score) || 0;
        }

        var match = {
            modeTitle: String(matchDetails.modeTitle || ''),
            artistId: String(matchDetails.artistId || ''),
            artistName: String(matchDetails.artistName || ''),
            score: Number(matchDetails.score) || 0,
            xpEarned: xpEarned,
            level: Number(matchDetails.level) || 0,
            detail: String(matchDetails.detail || ''),
            authMode: authMode,
            uid: profile && profile.uid ? profile.uid : '',
            playerName: playerName,
            timestamp: timestamp
        };

        try {
            var savedHistory = localStorage.getItem('gts_match_history');
            var history = savedHistory ? JSON.parse(savedHistory) : [];
            if (!Array.isArray(history)) {
                throw new Error('Saved match history must be an array');
            }
            history.unshift(match);
            history.splice(30);
            localStorage.setItem('gts_match_history', JSON.stringify(history));

            try {
                if (window.GTSAchievements && typeof window.GTSAchievements.evaluateAchievements === 'function') {
                    window.GTSAchievements.evaluateAchievements({
                        event: 'matchFinished',
                        match: match
                    });
                }
            } catch (error) {
                console.error('Unable to evaluate achievements for finished match:', error);
            }
        } catch (error) {
            console.error('Unable to save local match history:', error);
        }

        if (matchDetails.updateLeaderboard && match.artistId) {
            try {
                var savedLeaderboard = localStorage.getItem('gts_highscores_all');
                var leaderboard = savedLeaderboard ? JSON.parse(savedLeaderboard) : [];
                if (!Array.isArray(leaderboard)) {
                    throw new Error('Saved leaderboard must be an array');
                }
                leaderboard.push({
                    score: match.score,
                    artistId: match.artistId,
                    artistName: match.artistName,
                    level: match.level,
                    date: timestamp
                });
                leaderboard.sort(function (a, b) {
                    return Number(b.score) - Number(a.score);
                });
                leaderboard.splice(10);
                localStorage.setItem('gts_highscores_all', JSON.stringify(leaderboard));
            } catch (error) {
                console.error('Unable to update the local leaderboard:', error);
            }
        }

        return match;
    };
}());
