(function () {
    'use strict';


    var STORAGE_KEY = 'gts_achievements_v1';
    var ARTISTS_KEY = 'gts_achievement_artists_v1';
    var LYRIC_COUNT_KEY = 'gts_achievement_lyric_count_v1';
    var DAILY_STREAK_KEY = 'gts_daily_streak';
    var MATCH_HISTORY_KEY = 'gts_match_history';

    var ICON_BY_TYPE = {
        trophy: '🏆',
        star: '⭐',
        zap: '⚡',
        clock: '⏱️',
        compass: '🧭',
        fire: '🔥',
        book: '📖',
        crown: '👑'
    };

    var ACHIEVEMENTS = [
        { id: 'first_note', title: 'ก้าวแรกสู่เสียงเพลง', description: 'เล่นจบเกมใดก็ได้ครั้งแรก', iconType: 'trophy' },
        { id: 'speed_demon', title: 'หูไวแสง', description: 'ตอบถูกภายใน 3 วินาทีในโหมดเกมหลัก', iconType: 'zap' },
        { id: 'perfect_round', title: 'ไร้ที่ติ', description: 'ตอบถูกครบทุกข้อใน 1 เกมโดยไม่ผิดเลย', iconType: 'star' },
        { id: 'daily_streak_3', title: 'แฟนพันธุ์แท้ 3 วันซ้อน', description: 'เล่น Daily Challenge ครบ 3 วันติดต่อกัน', iconType: 'fire' },
        { id: 'artist_explorer', title: 'นักสำรวจดนตรี', description: 'เล่นทายเพลงครบ 10 ศิลปินที่แตกต่างกัน', iconType: 'compass' },
        { id: 'songless_blitz', title: 'หูเทพ 0.1 วิ', description: 'ทายถูกในขั้น 0.1 วินาทีของโหมด Songless', iconType: 'zap' },
        { id: 'lyric_scholar', title: 'เซียนแปลท่อนฮุก', description: 'ตอบถูกในโหมดแปลท่อนฮุกครบ 5 ครั้ง', iconType: 'book' },
        { id: 'xp_master', title: 'ตำนานนักฟัง', description: 'สะสมครบ 1,000 XP ขึ้นไป', iconType: 'crown' }
    ];

    var achievements = [];

    function readStoredArray(key, fallback) {
        try {
            var raw = localStorage.getItem(key);
            if (raw === null || raw === undefined) {
                return fallback === undefined ? [] : fallback;
            }
            var parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : (fallback === undefined ? [] : fallback);
        } catch (error) {
            console.warn('Unable to read ' + key + ' from localStorage:', error);
            return fallback === undefined ? [] : fallback;
        }
    }

    function readStoredNumber(key, fallback) {
        try {
            var raw = localStorage.getItem(key);
            if (raw === null || raw === undefined) {
                return fallback === undefined ? 0 : fallback;
            }
            var value = Number(raw);
            return Number.isFinite(value) ? value : (fallback === undefined ? 0 : fallback);
        } catch (error) {
            return fallback === undefined ? 0 : fallback;
        }
    }

    function load() {
        var stored = readStoredArray(STORAGE_KEY, []);
        var byId = {};
        stored.forEach(function (item) {
            if (item && item.id) {
                byId[item.id] = item;
            }
        });

        achievements = ACHIEVEMENTS.map(function (def) {
            var storedItem = byId[def.id];
            return {
                id: def.id,
                title: def.title,
                description: def.description,
                iconType: def.iconType,
                unlockedAt: storedItem && storedItem.unlockedAt ? String(storedItem.unlockedAt) : null
            };
        });
        return achievements;
    }

    function save() {
        try {
            var toStore = achievements.map(function (item) {
                return {
                    id: item.id,
                    title: item.title,
                    description: item.description,
                    iconType: item.iconType,
                    unlockedAt: item.unlockedAt
                };
            });
            localStorage.setItem(STORAGE_KEY, JSON.stringify(toStore));
        } catch (error) {
            console.warn('Unable to save achievements to localStorage:', error);
        }
    }

    function findAchievement(id) {
        return achievements.find(function (item) { return item.id === id; }) || null;
    }

    function unlock(id) {
        var achievement = findAchievement(id);
        if (!achievement) return false;
        if (achievement.unlockedAt) return false;
        achievement.unlockedAt = new Date().toISOString();
        save();
        return true;
    }

    function getAll() {
        return achievements.map(function (item) {
            return {
                id: item.id,
                title: item.title,
                description: item.description,
                iconType: item.iconType,
                unlocked: !!item.unlockedAt,
                unlockedAt: item.unlockedAt
            };
        });
    }

    function isUnlocked(id) {
        var achievement = findAchievement(id);
        return !!achievement && !!achievement.unlockedAt;
    }

    function incrementCounter(key) {
        var value = readStoredNumber(key, 0) + 1;
        try {
            localStorage.setItem(key, String(value));
        } catch (error) {
            console.warn('Unable to increment counter ' + key + ':', error);
        }
        return value;
    }

    function escapeHtml(text) {
        var div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function injectStyles() {
        if (document.getElementById('gts-achievements-styles')) return;
        var style = document.createElement('style');
        style.id = 'gts-achievements-styles';
        style.textContent =
            '#gts-achievement-toast-container {' +
            'position: fixed;' +
            'inset: auto 16px 16px auto;' +
            'z-index: 2000;' +
            'display: flex;' +
            'flex-direction: column;' +
            'gap: 10px;' +
            'pointer-events: none;' +
            'font-family: "Kanit", sans-serif;' +
            '}' +
            '.gts-achievement-toast {' +
            'pointer-events: auto;' +
            'display: flex;' +
            'align-items: center;' +
            'gap: 12px;' +
            'padding: 12px 16px;' +
            'border-radius: 14px;' +
            'background: rgba(20, 20, 20, 0.9);' +
            'border: 1px solid rgba(255, 215, 0, 0.45);' +
            'color: #fff;' +
            'box-shadow: 0 10px 30px rgba(0, 0, 0, 0.55);' +
            'backdrop-filter: blur(10px);' +
            'min-width: 280px;' +
            'max-width: 440px;' +
            'transform: translateX(40px);' +
            'opacity: 0;' +
            'transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.35s ease;' +
            '}' +
            '.gts-achievement-toast.is-visible {' +
            'transform: translateX(0);' +
            'opacity: 1;' +
            '}' +
            '.gts-achievement-icon {' +
            'font-size: 26px;' +
            'flex: 0 0 auto;' +
            '}' +
            '.gts-achievement-body {' +
            'min-width: 0;' +
            '}' +
            '.gts-achievement-title {' +
            'font-weight: 700;' +
            'font-size: 15px;' +
            'line-height: 1.25;' +
            'margin: 0 0 3px;' +
            '}' +
            '.gts-achievement-description {' +
            'margin: 0;' +
            'font-size: 13px;' +
            'opacity: 0.85;' +
            'line-height: 1.35;' +
            '}' +
            '@media (max-width: 480px) {' +
            '#gts-achievement-toast-container { inset: auto 10px 10px auto; }' +
            '.gts-achievement-toast { min-width: auto; width: 100%; max-width: none; }' +
            '}';
        document.head.appendChild(style);
    }

    function ensureContainer() {
        var container = document.getElementById('gts-achievement-toast-container');
        if (container) return container;
        container = document.createElement('div');
        container.id = 'gts-achievement-toast-container';
        document.body.appendChild(container);
        return container;
    }

    function showToast(achievement) {
        try {
            var container = ensureContainer();
            var icon = ICON_BY_TYPE[achievement.iconType] || '🏅';
            var element = document.createElement('div');
            element.className = 'gts-achievement-toast';
            element.setAttribute('role', 'status');
            element.setAttribute('aria-label', 'ปลดล็อกความสำเร็จ: ' + achievement.title);
            element.innerHTML =
                '<div class="gts-achievement-icon" aria-hidden="true">' + icon + '</div>' +
                '<div class="gts-achievement-body">' +
                '<div class="gts-achievement-title">🏆 ปลดล็อกเหรียญความสำเร็จ: ' + escapeHtml(achievement.title) + '</div>' +
                '<div class="gts-achievement-description">' + escapeHtml(achievement.description) + '</div>' +
                '</div>';
            container.appendChild(element);
            element.offsetHeight;
            element.classList.add('is-visible');
            window.setTimeout(function () {
                element.classList.remove('is-visible');
                window.setTimeout(function () {
                    if (element.parentNode === container) {
                        element.remove();
                    }
                }, 300);
            }, 5000);
        } catch (error) {
            console.error('Unable to show achievement toast:', error);
        }
    }

    function addPlayedArtist(artistId) {
        if (!artistId) return false;
        var artistIdString = String(artistId);
        var artists = readStoredArray(ARTISTS_KEY, []);
        if (artists.indexOf(artistIdString) !== -1) {
            return artists.length >= 10;
        }
        artists.push(artistIdString);
        try {
            localStorage.setItem(ARTISTS_KEY, JSON.stringify(artists));
        } catch (error) {
            console.warn('Unable to save played artists:', error);
        }
        return artists.length >= 10;
    }

    function computeTotalXP() {
        var history = readStoredArray(MATCH_HISTORY_KEY, []);
        return history.reduce(function (total, entry) {
            if (!entry) return total;
            var xp = Number(entry.xpEarned);
            if (Number.isFinite(xp)) {
                return total + xp;
            }
            var score = Number(entry.score || 0);
            if (Number.isFinite(score)) {
                return total + Math.round(score * 0.2);
            }
            return total;
        }, 0);
    }

    function evaluateAchievements(context) {
        context = context || {};
        var newlyUnlocked = [];

        function tryUnlock(id) {
            if (unlock(id)) {
                newlyUnlocked.push(id);
            }
        }

        try {
            switch (context.event) {
                case 'matchFinished':
                    tryUnlock('first_note');

                    var match = context.match || {};
                    if (String(match.modeTitle) === 'Daily Challenge') {
                        var streak = readStoredNumber(DAILY_STREAK_KEY, 0);
                        if (streak >= 3) {
                            tryUnlock('daily_streak_3');
                        }
                    }

                    if (addPlayedArtist(match.artistId)) {
                        tryUnlock('artist_explorer');
                    }

                    if (computeTotalXP() >= 1000) {
                        tryUnlock('xp_master');
                    }
                    break;

                case 'quickAnswer':
                    if (Number(context.responseTimeMs) <= 3000) {
                        tryUnlock('speed_demon');
                    }
                    break;

                case 'perfectGame':
                    if (context.perfect === true) {
                        tryUnlock('perfect_round');
                    }
                    break;

                case 'lyricSolved':
                    var lyricCount = incrementCounter(LYRIC_COUNT_KEY);
                    if (lyricCount >= 5) {
                        tryUnlock('lyric_scholar');
                    }
                    break;

                case 'songlessBlitz':
                    tryUnlock('songless_blitz');
                    break;

                default:
                    break;
            }
        } catch (error) {
            console.error('Achievement evaluation failed:', error);
        }

        newlyUnlocked.forEach(function (id) {
            var achievement = findAchievement(id);
            if (achievement) {
                showToast(achievement);
            }
        });

        return newlyUnlocked;
    }

    window.GTSAchievements = {
        load: load,
        getAll: getAll,
        isUnlocked: isUnlocked,
        unlock: unlock,
        evaluateAchievements: evaluateAchievements,
    };

    injectStyles();
    load();
})();
