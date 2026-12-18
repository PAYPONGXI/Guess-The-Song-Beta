// Shared loading/rendering logic for the artist selection pages
const ARTIST_IMAGE_CACHE_PREFIX = 'artist_real_photo_v4_';
const CATEGORY_GENRES = {
    international: {
        genres: [
            { id: 'hip-hop', name: 'Hip-Hop' },
            { id: 'emo-rap', name: 'Emo Rap' },
            { id: 'pop', name: 'Pop' },
            { id: 'r-b', name: 'R&B' },
            { id: 'rock', name: 'Rock' },
            { id: 'metal', name: 'Metal' },
            { id: 'grunge', name: 'Grunge' }
        ],
        details: {
            'hip-hop': { description: 'Beats, bars, and bold stories.' },
            'emo-rap': { description: 'Raw feelings over melodic beats.' },
            'pop': { description: 'Big hooks and unforgettable hits.' },
            'r-b': { description: 'Smooth vocals and soulful grooves.' },
            'rock': { description: 'Anthems powered by electric guitars.' },
            'metal': { description: 'Heavy riffs and thunderous energy.' },
            'grunge': { description: 'Raw sounds with a rebellious edge.' }
        }
    },
    'thai-pop': {
        genres: [
            { id: 'thai-pop', name: 'Thai Pop' },
            { id: 'thai-rock', name: 'Thai Rock' },
            { id: 'thai-hip-hop', name: 'Thai Hip-Hop' },
            { id: 'thai-r-b', name: 'Thai R&B' },
            { id: 'thai-indie', name: 'Thai Indie' }
        ],
        details: {
            'thai-pop': { description: 'Thai hits, fresh hooks, and bright melodies.' },
            'thai-rock': { description: 'Thai anthems powered by electric guitars.' },
            'thai-hip-hop': { description: 'Thai beats, bars, and bold stories.' },
            'thai-r-b': { description: 'Thai vocals and smooth, soulful grooves.' },
            'thai-indie': { description: 'Distinct sounds from Thailand’s indie scene.' }
        }
    }
};

function getGenreSvgIcon(genreId) {
    const icons = {
        'hip-hop': `
            <svg viewBox="0 0 96 96" width="96" height="96" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
                <defs>
                    <linearGradient id="hipMetal" x1="35" y1="18" x2="61" y2="69" gradientUnits="userSpaceOnUse">
                        <stop stop-color="#F6F8FF"/><stop offset=".48" stop-color="#A8B1C8"/><stop offset="1" stop-color="#656B82"/>
                    </linearGradient>
                    <linearGradient id="hipGold" x1="42" y1="68" x2="54" y2="87" gradientUnits="userSpaceOnUse">
                        <stop stop-color="#FFF2A8"/><stop offset=".5" stop-color="#DDAE48"/><stop offset="1" stop-color="#9A6823"/>
                    </linearGradient>
                    <filter id="hipGlow" x="-30%" y="-30%" width="160%" height="160%">
                        <feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
                    </filter>
                </defs>
                <path d="M20 34c-7 8-7 20 0 28M76 34c7 8 7 20 0 28" stroke="#A98AF4" stroke-width="4" stroke-linecap="round" filter="url(#hipGlow)"/>
                <path d="M27 40c-4 5-4 11 0 16M69 40c4 5 4 11 0 16" stroke="#D1C0FF" stroke-width="3" stroke-linecap="round"/>
                <rect x="38" y="14" width="20" height="48" rx="10" fill="url(#hipMetal)" stroke="#F2F4FF" stroke-width="2"/>
                <rect x="43" y="20" width="10" height="36" rx="5" fill="#5D6278" fill-opacity=".58"/>
                <path d="M38 31h20M38 38h20M38 45h20M38 52h20" stroke="#E5E8F4" stroke-width="1.5" stroke-opacity=".72"/>
                <path d="M34 55c0 12 6 20 14 20s14-8 14-20" stroke="url(#hipGold)" stroke-width="5" stroke-linecap="round"/>
                <path d="M48 75v9M36 84h24" stroke="url(#hipGold)" stroke-width="5" stroke-linecap="round"/>
                <circle cx="48" cy="84" r="3" fill="#FFF2A8"/>
            </svg>`,
        'emo-rap': `
            <svg viewBox="0 0 96 96" width="96" height="96" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
                <defs>
                    <linearGradient id="emoLeft" x1="18" y1="18" x2="48" y2="78" gradientUnits="userSpaceOnUse">
                        <stop stop-color="#FF6E9D"/><stop offset="1" stop-color="#A90C39"/>
                    </linearGradient>
                    <linearGradient id="emoRight" x1="78" y1="22" x2="48" y2="78" gradientUnits="userSpaceOnUse">
                        <stop stop-color="#FF9CB8"/><stop offset="1" stop-color="#D72A58"/>
                    </linearGradient>
                    <filter id="emoGlow" x="-30%" y="-30%" width="160%" height="160%">
                        <feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
                    </filter>
                </defs>
                <path d="M48 78C41 72 17 56 15 38C13 24 23 16 34 18C40 19 45 23 48 29V78Z" fill="url(#emoLeft)" stroke="#FFB1C7" stroke-width="2"/>
                <path d="M48 78C55 72 79 56 81 38C83 24 73 16 62 18C56 19 51 23 48 29V78Z" fill="url(#emoRight)" stroke="#FFB1C7" stroke-width="2"/>
                <path d="M48 29 54 42 48 48 54 57 48 67" stroke="#CBB0FF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" filter="url(#emoGlow)"/>
                <path d="M23 27c4-5 9-6 14-3" stroke="#FFD9E5" stroke-width="3" stroke-linecap="round" opacity=".82"/>
                <path d="M70 72v12c-1-1-4-1-5 1-2 2 0 5 3 5 3 0 5-2 5-5V77l7-2v-5l-10 2Z" fill="#E4D5FF" stroke="#FFF" stroke-opacity=".45"/>
            </svg>`,
        'pop': `
            <svg viewBox="0 0 96 96" width="96" height="96" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
                <defs>
                    <radialGradient id="popVinyl" cx="0" cy="0" r="1" gradientTransform="translate(38 32) rotate(52) scale(62)">
                        <stop stop-color="#4D5C5C"/><stop offset=".52" stop-color="#171D23"/><stop offset="1" stop-color="#07080D"/>
                    </radialGradient>
                    <linearGradient id="popLabel" x1="32" y1="34" x2="64" y2="64" gradientUnits="userSpaceOnUse">
                        <stop stop-color="#FF79B9"/><stop offset=".55" stop-color="#E43D91"/><stop offset="1" stop-color="#8D1957"/>
                    </linearGradient>
                </defs>
                <circle cx="48" cy="50" r="35" fill="url(#popVinyl)" stroke="#809494" stroke-width="2"/>
                <circle cx="48" cy="50" r="28" stroke="#AFC9C2" stroke-opacity=".28" stroke-width="2"/>
                <circle cx="48" cy="50" r="21" stroke="#AFC9C2" stroke-opacity=".18" stroke-width="1.5"/>
                <circle cx="48" cy="50" r="14" fill="url(#popLabel)" stroke="#FFB8DA" stroke-width="1.5"/>
                <circle cx="48" cy="50" r="4" fill="#1B1F23" stroke="#F9D5E7" stroke-width="1"/>
                <path d="M23 70 62 18" stroke="#FFF" stroke-opacity=".72" stroke-width="6" stroke-linecap="round"/>
                <path d="m75 17 2.4 7.6L85 27l-7.6 2.4L75 37l-2.4-7.6L65 27l7.6-2.4L75 17Z" fill="#FFF1A6"/>
                <path d="m18 15 1.6 5.4L25 22l-5.4 1.6L18 29l-1.6-5.4L11 22l5.4-1.6L18 15Z" fill="#BCEFCB"/>
            </svg>`,
        'r-b': `
            <svg viewBox="0 0 96 96" width="96" height="96" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
                <defs>
                    <linearGradient id="rbMoon" x1="24" y1="12" x2="67" y2="66" gradientUnits="userSpaceOnUse">
                        <stop stop-color="#EFFFFF"/><stop offset=".5" stop-color="#92D9E5"/><stop offset="1" stop-color="#4B99AD"/>
                    </linearGradient>
                    <linearGradient id="rbWave" x1="14" y1="68" x2="82" y2="68" gradientUnits="userSpaceOnUse">
                        <stop stop-color="#62C7DC"/><stop offset=".5" stop-color="#C8F4FF"/><stop offset="1" stop-color="#62AFC7"/>
                    </linearGradient>
                    <filter id="rbGlow" x="-30%" y="-30%" width="160%" height="160%">
                        <feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
                    </filter>
                </defs>
                <path d="M67 16c-22 3-36 20-32 40 3 15 17 25 32 23-14 13-36 12-49-2C3 61 8 39 24 26 36 16 52 12 67 16Z" fill="url(#rbMoon)" stroke="#DFFFFF" stroke-width="1.5" filter="url(#rbGlow)"/>
                <path d="M12 68c9-8 18-8 27 0 9 8 18 8 27 0 6-5 12-6 18-3M12 78c9-8 18-8 27 0 9 8 18 8 27 0 6-5 12-6 18-3" stroke="url(#rbWave)" stroke-width="5" stroke-linecap="round"/>
                <circle cx="69" cy="24" r="2.5" fill="#EFFFFF"/>
            </svg>`,
        'rock': `
            <svg viewBox="0 0 96 96" width="96" height="96" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
                <defs>
                    <linearGradient id="rockBody" x1="14" y1="62" x2="53" y2="42" gradientUnits="userSpaceOnUse">
                        <stop stop-color="#FF8A66"/><stop offset=".55" stop-color="#D95B45"/><stop offset="1" stop-color="#8E2F35"/>
                    </linearGradient>
                    <linearGradient id="rockBoard" x1="45" y1="48" x2="81" y2="16" gradientUnits="userSpaceOnUse">
                        <stop stop-color="#E7C08B"/><stop offset="1" stop-color="#8B5D45"/>
                    </linearGradient>
                </defs>
                <path d="M39 49c-9-8-20-6-27 2-8 10-4 25 8 31 11 6 24 1 29-10l-10-23Z" fill="url(#rockBody)" stroke="#FFB38E" stroke-width="2"/>
                <circle cx="27" cy="67" r="10" fill="#351F28" stroke="#FFB38E" stroke-width="2"/>
                <circle cx="27" cy="67" r="4" fill="#FFCC92"/>
                <path d="M41 48 71 18l10 10-31 34Z" fill="url(#rockBoard)" stroke="#F3D29E" stroke-width="2" stroke-linejoin="round"/>
                <path d="m70 19 8-10 11 10-8 11Z" fill="#A9A39A" stroke="#EEE3C9" stroke-width="1.5"/>
                <path d="m46 43 23-23M51 48l24-24M56 53l23-23" stroke="#72533F" stroke-width="1.5"/>
                <circle cx="58" cy="41" r="2" fill="#FFF1C3"/><circle cx="65" cy="34" r="2" fill="#FFF1C3"/><circle cx="72" cy="27" r="2" fill="#FFF1C3"/>
                <path d="M38 54l-9 9" stroke="#8A3D3A" stroke-width="4" stroke-linecap="round"/>
            </svg>`,
        'metal': `
            <svg viewBox="0 0 96 96" width="96" height="96" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
                <defs>
                    <linearGradient id="metalOuter" x1="18" y1="82" x2="78" y2="18" gradientUnits="userSpaceOnUse">
                        <stop stop-color="#A20D1F"/><stop offset=".55" stop-color="#EE3D27"/><stop offset="1" stop-color="#FF9A45"/>
                    </linearGradient>
                    <linearGradient id="metalInner" x1="48" y1="78" x2="48" y2="28" gradientUnits="userSpaceOnUse">
                        <stop stop-color="#FFB85C"/><stop offset=".55" stop-color="#FF6A32"/><stop offset="1" stop-color="#FFD46A"/>
                    </linearGradient>
                    <filter id="metalGlow" x="-30%" y="-30%" width="160%" height="160%">
                        <feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
                    </filter>
                </defs>
                <path d="M48 82c-19 0-30-11-28-27 1-11 8-16 14-23-1 11 5 16 8 18-2-18 7-29 14-38 1 17 11 24 8 39 7-5 10-11 10-18 9 9 10 18 5 28-5 11-17 21-31 21Z" fill="url(#metalOuter)" stroke="#FF8C50" stroke-width="2" filter="url(#metalGlow)"/>
                <path d="M48 75c-9-6-11-13-7-22 3-6 7-9 8-15 5 8 11 14 9 23-1 5-4 10-10 14Z" fill="url(#metalInner)" opacity=".95"/>
                <path d="M18 77c-5-7-8-14-7-21 5 6 10 9 16 10M78 77c5-7 8-14 7-21-5 6-10 9-16 10" stroke="#C69A7A" stroke-width="5" stroke-linecap="round"/>
            </svg>`,
        'grunge': `
            <svg viewBox="0 0 96 96" width="96" height="96" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
                <defs>
                    <linearGradient id="tapeShell" x1="16" y1="20" x2="78" y2="78" gradientUnits="userSpaceOnUse">
                        <stop stop-color="#C5B47A"/><stop offset=".5" stop-color="#8D7C53"/><stop offset="1" stop-color="#514E3E"/>
                    </linearGradient>
                </defs>
                <rect x="11" y="20" width="74" height="58" rx="6" fill="url(#tapeShell)" stroke="#D8C995" stroke-width="2"/>
                <rect x="18" y="27" width="60" height="37" rx="4" fill="#252A27" stroke="#E2CD96" stroke-width="1.5"/>
                <circle cx="33" cy="45" r="11" fill="#AFA98B" stroke="#F3DDA2" stroke-width="2"/>
                <circle cx="63" cy="45" r="11" fill="#AFA98B" stroke="#F3DDA2" stroke-width="2"/>
                <circle cx="33" cy="45" r="5" fill="#343A35"/><circle cx="63" cy="45" r="5" fill="#343A35"/>
                <path d="M33 45h30" stroke="#D1B56D" stroke-width="6"/>
                <path d="M24 70h48l-6 8H30l-6-8Z" fill="#68634F" stroke="#E0CB91" stroke-width="1.5"/>
                <rect x="39" y="69" width="18" height="7" rx="2" fill="#BEB18A"/>
                <circle cx="43" cy="72.5" r="1.5" fill="#343A35"/><circle cx="53" cy="72.5" r="1.5" fill="#343A35"/>
                <path d="M18 32h8M70 32h8M18 58h8M70 58h8" stroke="#F2DEAA" stroke-width="2" stroke-linecap="round" opacity=".65"/>
            </svg>`,
        'indie': `
            <svg viewBox="0 0 96 96" width="96" height="96" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
                <defs>
                    <linearGradient id="indieWood" x1="18" y1="76" x2="58" y2="32" gradientUnits="userSpaceOnUse">
                        <stop stop-color="#9A6138"/><stop offset=".5" stop-color="#D4A469"/><stop offset="1" stop-color="#F0C98A"/>
                    </linearGradient>
                    <linearGradient id="indieBoard" x1="50" y1="42" x2="77" y2="15" gradientUnits="userSpaceOnUse">
                        <stop stop-color="#B6B28A"/><stop offset="1" stop-color="#6E704F"/>
                    </linearGradient>
                </defs>
                <path d="M43 40c-12-5-24 3-28 16-5 17 7 31 24 30 13-1 22-11 22-24 0-7-3-13-9-18l-9-4Z" fill="url(#indieWood)" stroke="#F2D69E" stroke-width="2"/>
                <circle cx="41" cy="62" r="10" fill="#3C3228" stroke="#F1C88B" stroke-width="2"/>
                <circle cx="41" cy="62" r="5" fill="#171A18"/>
                <path d="m50 43 26-27 9 8-28 29Z" fill="url(#indieBoard)" stroke="#E1D2A2" stroke-width="2" stroke-linejoin="round"/>
                <path d="m76 17 8-8 8 8-7 8Z" fill="#8A8C62" stroke="#DCD79A" stroke-width="1.5"/>
                <path d="M48 46 72 22M52 51l25-25M56 55l25-25M60 59l23-23" stroke="#E7DDBA" stroke-width="1" opacity=".85"/>
                <path d="M80 61c7-2 10-8 9-14-7 1-12 5-13 12 4 0 7-2 10-5M76 68c-4-3-9-3-13 0 3 6 8 8 14 7 0-3-1-5-3-7" fill="#AFCB7A" stroke="#DDF2A5" stroke-width="1"/>
                <path d="m16 21 2.2 6.8L25 30l-6.8 2.2L16 39l-2.2-6.8L7 30l6.8-2.2L16 21Z" fill="#F3DF9A"/>
            </svg>`,
        'thai-hip-hop': null,
        'thai-pop': null,
        'thai-r-b': null,
        'thai-rock': null,
        'thai-indie': null
    };

    if (genreId === 'thai-hip-hop') return icons['hip-hop'];
    if (genreId === 'thai-pop') return icons.pop;
    if (genreId === 'thai-r-b') return icons['r-b'];
    if (genreId === 'thai-rock') return icons.rock;
    if (genreId === 'thai-indie') return icons.indie;
    return icons[genreId] || icons.pop;
}
const FAVORITE_GENRES_STORAGE_KEY = 'gts_favorite_genres';
const FAVORITE_ARTISTS_STORAGE_KEY = 'gts_favorite_artists_v1';
const NON_MUSIC_SEARCH_CATEGORIES = new Set([
    'podcast',
    'spoken word',
    'audiobook',
    "children's music",
    'sound effects'
]);
let selectionArtists = [];
let selectionGenres;
let selectedGenre = null;
let deezerSearchTimer = null;
let deezerSearchRequestId = 0;

function clearLegacyArtistImageCache() {
    try {
        Object.keys(localStorage).forEach(key => {
            if (
                key.startsWith('gts_artist_image_') ||
                (key.startsWith('artist_real_photo_v') && !key.startsWith(ARTIST_IMAGE_CACHE_PREFIX))
            ) {
                localStorage.removeItem(key);
            }
        });
    } catch (error) {
        console.error('Unable to clear legacy artist image cache:', error);
    }
}

clearLegacyArtistImageCache();

async function fetchArtists() {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(mockArtists);
        }, 1500);
    });
}

function getArtistsByCategory(artists, category) {
    if (category === 'pop' || category === 'rock') {
        return artists.filter(artist =>
            artist.subGenreIds && artist.subGenreIds.includes(category)
        );
    }

    return artists.filter(artist =>
        artist.category === category
    );
}

async function loadArtists() {
    const loadingState = document.getElementById('loadingState');
    const errorState = document.getElementById('errorState');
    const artistsGrid = document.getElementById('artistsGrid');
    const genreGrid = document.getElementById('genreGrid');
    const emptySearchState = document.getElementById('emptySearchState');

    loadingState.style.display = 'flex';
    errorState.style.display = 'none';
    artistsGrid.style.display = 'none';
    if (genreGrid) genreGrid.style.display = 'none';
    if (emptySearchState) emptySearchState.style.display = 'none';

    try {
        const allArtists = await fetchArtists();
        const category = document.body.dataset.artistCategory || 'international';
        const artists = getArtistsByCategory(allArtists, category);

        loadingState.style.display = 'none';

        if (CATEGORY_GENRES[category] && genreGrid && document.getElementById('artistSearch')) {
            selectionArtists = artists;
            selectionGenres = CATEGORY_GENRES[category];
            selectedGenre = null;
            renderCategorySelection();
        } else {
            artistsGrid.style.display = 'grid';
            renderArtists(artists);
        }

    } catch (error) {
        console.error('Error loading artists:', error);

        loadingState.style.display = 'none';
        errorState.style.display = 'block';
    }
}

function renderCategorySelection() {
    if (!selectionGenres) return;

    const searchInput = document.getElementById('artistSearch');
    const backButton = document.getElementById('backToGenres');
    const genreGrid = document.getElementById('genreGrid');
    const artistsGrid = document.getElementById('artistsGrid');
    const genreResultsTitle = document.getElementById('genreResultsTitle');
    const artistResultsTitle = document.getElementById('artistResultsTitle');
    const emptySearchState = document.getElementById('emptySearchState');
    const query = searchInput.value.trim();

    genreGrid.style.display = 'none';
    artistsGrid.style.display = 'none';
    genreResultsTitle.style.display = 'none';
    artistResultsTitle.style.display = 'none';
    emptySearchState.style.display = 'none';
    backButton.hidden = !selectedGenre;
    backButton.style.display = selectedGenre ? 'inline-flex' : 'none';

    if (query) {
        const normalizedQuery = query.toLocaleLowerCase();
        const matchingGenres = selectedGenre ? [] : selectionGenres.genres.filter(genre =>
            genre.name.toLocaleLowerCase().includes(normalizedQuery)
        );
        const matchingArtists = deduplicateArtists(filterArtistsByName(selectionArtists, query));

        if (matchingGenres.length) {
            genreResultsTitle.textContent = 'Matching sub-genres';
            genreResultsTitle.style.display = 'block';
            genreGrid.style.display = 'grid';
            renderGenres(matchingGenres);
        }

        if (matchingArtists.length) {
            artistResultsTitle.textContent = 'Matching artists';
            artistResultsTitle.style.display = 'block';
            artistsGrid.style.display = 'grid';
            renderArtists(matchingArtists);
        }

        emptySearchState.textContent = document.body.dataset.artistCategory === 'thai-pop'
            ? 'No matching Thai genres or artists found.'
            : 'No matching genres or artists found.';
        emptySearchState.style.display = matchingGenres.length || matchingArtists.length ? 'none' : 'block';
        return;
    }

    if (selectedGenre) {
        const genre = selectionGenres.genres.find(item => item.id === selectedGenre);
        const genreArtists = selectionArtists.filter(artist =>
            artist.subGenreIds && artist.subGenreIds.includes(genre.id)
        );

        artistsGrid.style.display = 'grid';
        artistResultsTitle.textContent = `Artists in ${genre.name}`;
        artistResultsTitle.style.display = 'block';
        renderArtists(genreArtists);
        emptySearchState.textContent = document.body.dataset.artistCategory === 'thai-pop'
            ? 'No matching Thai artists found.'
            : 'No matching artists found.';
        emptySearchState.style.display = genreArtists.length ? 'none' : 'block';
        return;
    }

    genreResultsTitle.textContent = 'Choose a sub-genre';
    genreResultsTitle.style.display = 'block';
    genreGrid.style.display = 'grid';
    renderGenres(selectionGenres.genres);
}

function filterArtistsByName(artists, query) {
    if (!query) return artists;
    return artists.filter(artist => isArtistSearchMatch(query, [
        artist.name,
        ...(artist.aliases || [])
    ]));
}

function normalizeArtistName(name) {
    return normalizeArtistSearchText(name);
}

function getVowelFallbackQuery(query) {
    if (query.length < 4) return query;

    const firstVowel = query.search(/[aeiou]/i);
    if (firstVowel === -1) return query;

    const vowel = query[firstVowel].toLocaleLowerCase();
    const replacements = { a: 'e', e: 'a', i: 'e', o: 'u', u: 'o' };
    const replacement = replacements[vowel];
    if (!replacement) return query;

    const replacementWithCase = query[firstVowel] === query[firstVowel].toLocaleUpperCase()
        ? replacement.toLocaleUpperCase()
        : replacement;
    let fallbackQuery = query.slice(0, firstVowel) +
        replacementWithCase +
        query.slice(firstVowel + 1);
    const redundantVowel = fallbackQuery.toLocaleLowerCase().indexOf(replacement, firstVowel + 1);
    if (redundantVowel !== -1) {
        fallbackQuery = fallbackQuery.slice(0, redundantVowel) +
            fallbackQuery.slice(redundantVowel + 1);
    }
    return fallbackQuery;
}

function findCuratedArtistByName(name) {
    const normalizedName = normalizeArtistName(name);
    return mockArtists.find(artist =>
        [artist.name, ...(artist.aliases || [])].some(alias =>
            normalizeArtistName(alias) === normalizedName
        )
    );
}

function isNonMusicSearchResult(result) {
    return ['genre', 'primaryGenreName', 'kind'].some(field => {
        const values = Array.isArray(result[field]) ? result[field] : [result[field]];
        return values.some(value =>
            typeof value === 'string' &&
            NON_MUSIC_SEARCH_CATEGORIES.has(value.trim().toLocaleLowerCase())
        );
    });
}

function deduplicateArtists(artists) {
    const artistsByName = new Map();
    return artists.filter(artist => {
        const normalizedName = normalizeArtistName(artist.name);
        if (!normalizedName) return false;
        const existingArtist = artistsByName.get(normalizedName);
        if (existingArtist) {
            if (artist.isVerified) existingArtist.isVerified = true;
            return false;
        }
        artistsByName.set(normalizedName, artist);
        if (!artist.isExternal) {
            (artist.aliases || []).forEach(alias => {
                artistsByName.set(normalizeArtistName(alias), artist);
            });
        }
        return true;
    });
}

function renderGenres(genres) {
    const genreGrid = document.getElementById('genreGrid');
    const favoriteGenres = getFavoriteGenres();

    genreGrid.innerHTML = genres.map(genre => {
        const details = selectionGenres.details[genre.id];
        const genreArtists = selectionArtists
            .filter(artist => artist.subGenreIds && artist.subGenreIds.includes(genre.id))
            .slice(0, 3);
        const isFavorite = favoriteGenres.includes(genre.id) || favoriteGenres.includes(genre.name);

        return `
            <article class="genre-card genre-card--${genre.id}" data-genre="${genre.name}" data-genre-id="${genre.id}">
                <button class="genre-card-main" type="button" aria-label="Browse ${genre.name} artists">
                    <span class="genre-card-emoji" aria-hidden="true">${getGenreSvgIcon(genre.id)}</span>
                    <span class="genre-card-info">
                        <span class="genre-card-name">${genre.name}</span>
                        <span class="genre-card-description">${details.description}</span>
                    </span>
                </button>
                <button
                    class="genre-favorite${isFavorite ? ' is-favorite' : ''}"
                    type="button"
                    aria-label="${isFavorite ? 'Remove' : 'Add'} ${genre.name} ${isFavorite ? 'from' : 'to'} favorites"
                    aria-pressed="${isFavorite}"
                >♥</button>
                <div class="genre-card-avatars" aria-label="Artists in ${genre.name}">
                    ${genreArtists.map(artist => `
                        <span class="genre-avatar">
                            <img ${artist.image ? `src="${artist.image}"` : ''} alt="${artist.name}" data-artist-id="${artist.id}" loading="lazy">
                            <span class="genre-avatar-fallback" aria-hidden="true" style="display: ${artist.image ? 'none' : 'flex'};">
                                ${artist.name.charAt(0)}
                            </span>
                        </span>
                    `).join('')}
                </div>
            </article>
        `;
    }).join('');

    genreGrid.querySelectorAll('.genre-card').forEach(card => {
        card.querySelector('.genre-card-main').addEventListener('click', () => {
            selectedGenre = card.dataset.genreId;
            document.getElementById('artistSearch').value = '';
            scheduleDeezerArtistSearch('');
            renderCategorySelection();
        });

        card.querySelectorAll('.genre-avatar img').forEach(image => {
            const artist = selectionArtists.find(item => item.id === image.dataset.artistId);
            const showFallback = () => {
                const fallback = image.nextElementSibling;
                image.style.display = 'none';
                fallback.style.display = 'flex';
                loadArtistFallbackImage(image, fallback, artist);
            };

            image.addEventListener('error', showFallback, { once: true });
            if (!artist.image) showFallback();
        });

        card.querySelector('.genre-favorite').addEventListener('click', event => {
            const button = event.currentTarget;
            const genre = card.dataset.genreId;
            const genreName = card.dataset.genre;
            const favorites = getFavoriteGenres();
            const isFavorite = favorites.includes(genre) || favorites.includes(genreName);
            const updatedFavorites = isFavorite
                ? favorites.filter(favorite => favorite !== genre && favorite !== genreName)
                : [...favorites.filter(favorite => favorite !== genreName), genre];

            saveFavoriteGenres(updatedFavorites);
            button.classList.toggle('is-favorite', !isFavorite);
            button.setAttribute('aria-pressed', String(!isFavorite));
            button.setAttribute(
                'aria-label',
                `${!isFavorite ? 'Remove' : 'Add'} ${genre} ${!isFavorite ? 'from' : 'to'} favorites`
            );
        });
    });
}

function fetchDeezerJsonp(url, timeoutMs = 10000) {
    return new Promise((resolve, reject) => {
        const callbackName = `gtsDeezerCallback${Date.now()}${Math.random().toString(36).slice(2)}`;
        const script = document.createElement('script');
        let timeoutId;

        const cleanup = () => {
            window.clearTimeout(timeoutId);
            script.remove();
            delete window[callbackName];
        };
        const finish = (error, result) => {
            cleanup();
            if (error) reject(error);
            else resolve(result);
        };

        window[callbackName] = result => finish(null, result);
        script.onerror = () => finish(new Error('Deezer JSONP request failed'));
        timeoutId = window.setTimeout(
            () => finish(new Error('Deezer JSONP request timed out')),
            timeoutMs
        );
        const separator = url.includes('?') ? '&' : '?';
        script.src = `${url}${separator}output=jsonp&callback=${encodeURIComponent(callbackName)}`;
        document.head.appendChild(script);
    });
}

function normalizeDeezerArtists(artists) {
    const category = document.body.dataset.artistCategory || 'international';
    return artists
        .filter(artist =>
            artist &&
            artist.id &&
            artist.name &&
            !isNonMusicSearchResult(artist)
        )
        .map(artist => ({
            id: `deezer-${artist.id}`,
            deezerId: artist.id,
            name: artist.name,
            image: artist.picture_medium || '',
            category,
            country: category === 'thai-pop' ? 'TH' : undefined,
            isExternal: true,
            isVerified: Number(artist.nb_fan) >= 5000
        }));
}

function fetchItunesJsonp(params) {
    return new Promise((resolve, reject) => {
        const callbackName = `gtsItunesCallback${Date.now()}${Math.random().toString(36).slice(2)}`;
        const script = document.createElement('script');
        let timeoutId;

        const cleanup = () => {
            window.clearTimeout(timeoutId);
            script.remove();
            delete window[callbackName];
        };
        const finish = (error, result) => {
            cleanup();
            if (error) reject(error);
            else resolve(result);
        };

        window[callbackName] = result => finish(null, result);
        script.onerror = () => finish(new Error('iTunes JSONP request failed'));
        timeoutId = window.setTimeout(
            () => finish(new Error('iTunes JSONP request timed out')),
            10000
        );
        params.set('callback', callbackName);
        script.src = `https://itunes.apple.com/search?${params.toString()}`;
        document.head.appendChild(script);
    });
}

async function searchItunesArtists(query) {
    const category = document.body.dataset.artistCategory || 'international';
    const normalizedQuery = normalizeArtistName(query);
    if (!normalizedQuery) return [];

    const params = new URLSearchParams({
        term: query,
        entity: 'musicArtist',
        limit: category === 'thai-pop' ? '15' : '20',
        country: category === 'thai-pop' ? 'TH' : 'US'
    });
    const result = await fetchItunesJsonp(params);
    if (!Array.isArray(result.results)) throw new Error('Invalid iTunes artist response');

    return result.results
        .filter(artist =>
            artist &&
            artist.artistId &&
            typeof artist.artistName === 'string' &&
            artist.artistName &&
            !isNonMusicSearchResult(artist) &&
            isArtistSearchMatch(query, [artist.artistName])
        )
        .filter(artist => category !== 'thai-pop' || (
            /[\u0E00-\u0E7F]/u.test(artist.artistName) ||
            (typeof artist.primaryGenreName === 'string' &&
                artist.primaryGenreName.toLocaleLowerCase().includes('thai'))
        ))
        .map(artist => ({
            id: `itunes-${artist.artistId}`,
            name: artist.artistName,
            image: '',
            category,
            country: category === 'thai-pop' ? 'TH' : undefined,
            isExternal: true
        }));
}

async function searchItunesSongArtists(query) {
    const category = document.body.dataset.artistCategory || 'international';
    const normalizedQuery = normalizeArtistName(query);
    const params = new URLSearchParams({
        term: query,
        entity: 'song',
        limit: '10',
        country: category === 'thai-pop' ? 'TH' : 'US'
    });
    const result = await fetchItunesJsonp(params);
    if (!Array.isArray(result.results)) throw new Error('Invalid iTunes song response');

    const artistsById = new Map();
    result.results.forEach((track, index) => {
        if (
            !track ||
            !track.artistId ||
            typeof track.artistName !== 'string' ||
            !track.artistName ||
            isNonMusicSearchResult(track) ||
            !isArtistSearchMatch(query, query.length >= 3
                ? [track.trackName, track.artistName]
                : [track.artistName]) ||
            (category === 'thai-pop' && !(
                /[\u0E00-\u0E7F]/u.test(track.artistName) ||
                (typeof track.primaryGenreName === 'string' &&
                    track.primaryGenreName.toLocaleLowerCase().includes('thai'))
            ))
        ) return;

        const curatedArtist = findCuratedArtistByName(track.artistName);
        const key = curatedArtist && curatedArtist.category === category
            ? curatedArtist.id
            : String(track.artistId);
        const existing = artistsById.get(key);
        if (existing) {
            existing.trackHits += 1;
            return;
        }

        artistsById.set(key, {
            artist: curatedArtist && curatedArtist.category === category
                ? curatedArtist
                : {
                    id: `itunes-${track.artistId}`,
                    name: track.artistName,
                    image: '',
                    category,
                    country: category === 'thai-pop' ? 'TH' : undefined,
                    isExternal: true
                },
            trackHits: 1,
            firstResultIndex: index
        });
    });
    return Array.from(artistsById.values())
        .sort((a, b) =>
            b.trackHits - a.trackHits ||
            a.firstResultIndex - b.firstResultIndex
        )
        .map(entry => {
            if (!entry.artist.isExternal) return entry.artist;
            return {
                ...entry.artist,
                isVerified: entry.trackHits >= 2 ||
                    (entry.trackHits >= 1 &&
                        normalizeArtistName(entry.artist.name) === normalizedQuery)
            };
        });
}

async function searchArtists(query, requestId) {
    const normalizedQuery = normalizeArtistName(query);
    if (!normalizedQuery) return;

    const isThaiCategory = document.body.dataset.artistCategory === 'thai-pop';
    const searches = isThaiCategory
        ? [null, searchItunesArtists(query), searchItunesSongArtists(query)]
        : [
            fetchDeezerJsonp(
                `https://api.deezer.com/search/artist?q=${encodeURIComponent(query)}&limit=20`
            ),
            searchItunesArtists(query),
            searchItunesSongArtists(query)
        ];
    const [deezerSearch, itunesArtistSearch, itunesSongSearch] = await Promise.all(
        searches.map(search => search
            ? search.then(value => ({ status: 'fulfilled', value }), reason => ({ status: 'rejected', reason }))
            : Promise.resolve({ status: 'skipped' })
        )
    );
    if (requestId !== deezerSearchRequestId) return;

    let deezerArtists = [];
    let itunesArtists = [];
    let songArtists = [];
    if (deezerSearch.status === 'fulfilled') {
        if (!Array.isArray(deezerSearch.value.data)) {
            console.warn('Unable to search Deezer artists:', new Error('Invalid Deezer artist response'));
        } else {
            deezerArtists = normalizeDeezerArtists(deezerSearch.value.data).filter(artist =>
                isArtistSearchMatch(query, [artist.name])
            );
        }
    } else if (deezerSearch.status === 'rejected') {
        console.warn('Unable to search Deezer artists; trying iTunes:', deezerSearch.reason);
    }
    if (itunesArtistSearch.status === 'fulfilled') {
        itunesArtists = itunesArtistSearch.value;
    } else {
        console.warn('Unable to search iTunes artists:', itunesArtistSearch.reason);
    }
    if (itunesSongSearch.status === 'fulfilled') {
        songArtists = itunesSongSearch.value;
    } else {
        console.warn('Unable to search iTunes song titles:', itunesSongSearch.reason);
    }
    const localArtists = filterArtistsByName(selectionArtists, query);
    const initialArtists = songArtists.concat(localArtists, deezerArtists, itunesArtists);
    const fallbackQuery = getVowelFallbackQuery(query);
    let fallbackArtists = [];
    if (!initialArtists.some(artist => artist.isVerified) && fallbackQuery !== query) {
        try {
            fallbackArtists = await searchItunesArtists(fallbackQuery);
        } catch (error) {
            console.warn('Unable to search fallback iTunes artists:', error);
        }
        if (requestId !== deezerSearchRequestId) return;
    }
    const fallbackArtistNames = new Set(fallbackArtists.map(artist =>
        normalizeArtistName(artist.name)
    ));
    const artists = deduplicateArtists(initialArtists.concat(fallbackArtists)).sort((a, b) =>
        Number(Boolean(b.isVerified)) - Number(Boolean(a.isVerified)) ||
        Number(fallbackArtistNames.has(normalizeArtistName(b.name))) -
            Number(fallbackArtistNames.has(normalizeArtistName(a.name)))
    );
    const artistsGrid = document.getElementById('artistsGrid');
    const artistResultsTitle = document.getElementById('artistResultsTitle');
    const emptySearchState = document.getElementById('emptySearchState');
    const genreGrid = document.getElementById('genreGrid');
    const genreResultsTitle = document.getElementById('genreResultsTitle');
    const backButton = document.getElementById('backToGenres');

    const matchingGenres = !selectedGenre && selectionGenres
        ? selectionGenres.genres.filter(genre =>
            isArtistSearchMatch(query, [genre.name])
        )
        : [];
    backButton.hidden = !selectedGenre;
    backButton.style.display = selectedGenre ? 'inline-flex' : 'none';
    if (matchingGenres.length) {
        genreGrid.style.display = 'grid';
        genreResultsTitle.textContent = 'Matching sub-genres';
        genreResultsTitle.style.display = 'block';
        renderGenres(matchingGenres);
    } else {
        genreGrid.style.display = 'none';
        genreResultsTitle.style.display = 'none';
    }

    artistsGrid.style.display = artists.length ? 'grid' : 'none';
    artistResultsTitle.textContent = 'Matching artists';
    artistResultsTitle.style.display = artists.length ? 'block' : 'none';
    emptySearchState.textContent = document.body.dataset.artistCategory === 'thai-pop'
        ? 'No matching Thai genres or artists found.'
        : 'No matching genres or artists found.';
    emptySearchState.style.display = artists.length || matchingGenres.length ? 'none' : 'block';
    renderArtists(artists);
}

function scheduleDeezerArtistSearch(query) {
    window.clearTimeout(deezerSearchTimer);
    const requestId = ++deezerSearchRequestId;
    const normalizedQuery = normalizeArtistName(query);
    if (
        !normalizedQuery ||
        (document.body.dataset.artistCategory === 'thai-pop' && normalizedQuery.length < 2)
    ) return;

    deezerSearchTimer = window.setTimeout(() => {
        searchArtists(query, requestId);
    }, 350);
}

function getFavoriteGenres() {
    try {
        const favorites = JSON.parse(localStorage.getItem(FAVORITE_GENRES_STORAGE_KEY) || '[]');
        return Array.isArray(favorites) ? favorites : [];
    } catch (error) {
        console.error('Unable to read favorite genres:', error);
        return [];
    }
}

function saveFavoriteGenres(favorites) {
    try {
        localStorage.setItem(FAVORITE_GENRES_STORAGE_KEY, JSON.stringify(favorites));
    } catch (error) {
        console.error('Unable to save favorite genres:', error);
    }
}

function getFavoriteArtists() {
    try {
        const favorites = JSON.parse(localStorage.getItem(FAVORITE_ARTISTS_STORAGE_KEY) || '[]');
        return Array.isArray(favorites) ? favorites : [];
    } catch (error) {
        console.error('Unable to read favorite artists:', error);
        return [];
    }
}

function saveFavoriteArtists(favorites) {
    try {
        localStorage.setItem(FAVORITE_ARTISTS_STORAGE_KEY, JSON.stringify(favorites));
    } catch (error) {
        console.error('Unable to save favorite artists:', error);
    }
}

function renderArtists(artists) {
    const artistsGrid = document.getElementById('artistsGrid');
    const category = document.body.dataset.artistCategory || 'international';
    const favoriteArtists = getFavoriteArtists();
    const favoritedInCategory = favoriteArtists.filter(id =>
        artists.some(artist => artist.id === id && artist.category === category)
    );

    let shelfHtml = '';
    if (favoritedInCategory.length) {
        const favoriteArtistObjs = artists.filter(artist => favoritedInCategory.includes(artist.id));
        shelfHtml = `
            <section class="favorites-shelf">
                <h2 class="favorites-shelf-title">❤️ ศิลปินโปรดของฉัน (My Favorites)</h2>
                <div class="favorites-shelf-grid">
                    ${favoriteArtistObjs.map(artist => `
                        <a href="${getArtistGameUrl(artist)}" class="favorites-shelf-card">
                            <div class="favorites-shelf-image">
                                ${artist.image ? `<img src="${escapeHtml(artist.image)}" alt="${escapeHtml(artist.name)}">` : `<div class="artist-fallback">${escapeHtml(artist.name.charAt(0))}</div>`}
                            </div>
                            <h3 class="favorites-shelf-name">${escapeHtml(artist.name)}</h3>
                        </a>
                    `).join('')}
                </div>
            </section>
        `;
    }

    artistsGrid.innerHTML = shelfHtml + artists.map(artist => `
        <a href="${getArtistGameUrl(artist)}" class="artist-card">
            <div class="artist-image-container">
                <img
                    ${artist.image ? `src="${escapeHtml(artist.image)}"` : ''}
                    alt="${escapeHtml(artist.name)}"
                    class="artist-image"
                    loading="lazy"
                >
                <div class="artist-fallback" style="display: ${artist.image ? 'none' : 'flex'};">
                    ${escapeHtml(artist.name.charAt(0))}
                </div>
            </div>
            <button class="artist-card-heart${favoritedInCategory.includes(artist.id) ? ' is-favorite' : ''}" type="button" aria-label="${favoritedInCategory.includes(artist.id) ? 'Remove from favorites' : 'Add to favorites'} ${escapeHtml(artist.name)}" aria-pressed="${favoritedInCategory.includes(artist.id)}">❤️</button>
            <h3 class="artist-name">
                ${escapeHtml(artist.name)}
                ${!artist.isExternal || artist.isVerified ? '<span class="artist-verified" aria-label="Verified artist">✓</span>' : ''}
            </h3>
        </a>
    `).join('');

    artistsGrid.querySelectorAll('.artist-card').forEach((card, index) => {
        const image = card.querySelector('.artist-image');
        const fallback = card.querySelector('.artist-fallback');
        const heartButton = card.querySelector('.artist-card-heart');
        const artist = artists[index];

        const showFallback = () => {
            image.style.display = 'none';
            fallback.style.display = 'flex';
            loadArtistFallbackImage(image, fallback, artist);
        };

        image.addEventListener('error', showFallback, { once: true });
        if (!artists[index].image) showFallback();

        heartButton.addEventListener('click', event => {
            event.preventDefault();
            event.stopPropagation();
            const isCurrentlyFavorite = favoritedInCategory.includes(artist.id);
            let favorites = getFavoriteArtists();
            if (isCurrentlyFavorite) {
                favorites = favorites.filter(id => id !== artist.id);
            } else {
                favorites = [...favorites, artist.id];
            }
            saveFavoriteArtists(favorites);
            renderArtists(artists);
            heartButton.classList.toggle('is-favorite', !isCurrentlyFavorite);
            heartButton.setAttribute('aria-pressed', String(!isCurrentlyFavorite));
            heartButton.setAttribute(
                'aria-label',
                `${!isCurrentlyFavorite ? 'Remove' : 'Add'} to favorites ${escapeHtml(artist.name)}`
            );
        });

        card.addEventListener('click', event => {
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

            event.preventDefault();
            document.body.classList.add('page-exit');
            window.setTimeout(() => {
                window.location.href = card.href;
            }, 250);
        });
    });
}

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character]);
}

function getArtistGameUrl(artist) {
    const params = new URLSearchParams({ artist: artist.id });
    if (artist.isExternal) {
        params.set('artistName', artist.name);
        if (artist.image) params.set('artistImage', artist.image);
        params.set('artistCategory', artist.category);
        if (artist.country) params.set('artistCountry', artist.country);
    }
    return `game.html?${params.toString()}`;
}

function loadImageSource(image, source) {
    return new Promise(resolve => {
        const cleanup = () => {
            image.removeEventListener('load', onLoad);
            image.removeEventListener('error', onError);
        };
        const onLoad = () => {
            cleanup();
            resolve(true);
        };
        const onError = () => {
            cleanup();
            resolve(false);
        };

        image.removeAttribute('src');
        image.addEventListener('load', onLoad);
        image.addEventListener('error', onError);
        image.src = source;
    });
}

let nextDeezerRequestAt = 0;

async function fetchDeezerArtist(artistName) {
    const requestAt = Math.max(Date.now(), nextDeezerRequestAt);
    nextDeezerRequestAt = requestAt + 150;
    await new Promise(resolve => window.setTimeout(resolve, requestAt - Date.now()));

    return fetchDeezerJsonp(
        `https://api.deezer.com/search/artist?q=${encodeURIComponent(artistName)}&limit=1`,
        5000
    );
}

async function fetchItunesArtwork(artistName) {
    const params = new URLSearchParams({
        term: artistName,
        entity: 'song',
        limit: '10',
        country: document.body.dataset.artistCategory === 'thai-pop' ? 'TH' : 'US'
    });
    const result = await fetchItunesJsonp(params);
    if (!Array.isArray(result.results)) throw new Error('Invalid iTunes artwork response');

    const matchingArtist = result.results.find(item =>
        typeof item.artistName === 'string' &&
        normalizeArtistName(item.artistName).includes(normalizeArtistName(artistName)) &&
        typeof item.artworkUrl100 === 'string'
    );
    return matchingArtist
        ? matchingArtist.artworkUrl100.replace(/\d+x\d+bb/gi, '300x300bb')
        : '';
}

async function loadArtistFallbackImage(image, fallback, artist) {
    const cacheKey = `${ARTIST_IMAGE_CACHE_PREFIX}${artist.id}`;
    let cachedImage;

    image.loading = 'eager';

    try {
        cachedImage = localStorage.getItem(cacheKey);
    } catch (error) {
        console.error('Unable to read cached artist image:', error);
    }

    if (cachedImage) {
        if (await loadImageSource(image, cachedImage)) {
            image.style.display = '';
            fallback.style.display = 'none';
            return;
        }

        try {
            localStorage.removeItem(cacheKey);
        } catch (error) {
            console.error('Unable to remove invalid cached artist image:', error);
        }
    }

    try {
        const result = await fetchDeezerArtist(artist.name);
        const deezerMatch = result.data && (
            result.data.find(item =>
                item.name &&
                item.name.toLocaleLowerCase() === artist.name.toLocaleLowerCase()
            ) || result.data[0]
        );
        const deezerImage = deezerMatch && (deezerMatch.picture_medium || deezerMatch.picture_big);

        if (deezerImage && await loadImageSource(image, deezerImage)) {
            image.style.display = '';
            fallback.style.display = 'none';

            try {
                localStorage.setItem(cacheKey, deezerImage);
            } catch (error) {
                console.error('Unable to cache artist image:', error);
            }
            return;
        }

        if (deezerImage) {
            console.warn(`Unable to load Deezer image for ${artist.name}`);
        } else {
            console.warn(`No Deezer image found for ${artist.name}`);
        }
    } catch (error) {
        console.error(`Unable to fetch Deezer image for ${artist.name}:`, error);
    }

    try {
        const itunesImage = await fetchItunesArtwork(artist.name);
        if (itunesImage && await loadImageSource(image, itunesImage)) {
            image.style.display = '';
            fallback.style.display = 'none';
            try {
                localStorage.setItem(cacheKey, itunesImage);
            } catch (error) {
                console.error('Unable to cache artist image:', error);
            }
            return;
        }
    } catch (error) {
        console.warn(`Unable to fetch iTunes artwork for ${artist.name}:`, error);
    }

    try {
        const search = `${artist.name} musician OR band`;
        const response = await fetch(`https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(search)}&gsrlimit=1&prop=pageimages&format=json&pithumbsize=500&origin=*`);
        if (!response.ok) {
            throw new Error(`Wikipedia API returned ${response.status}`);
        }

        const result = await response.json();
        const pages = result.query && result.query.pages;
        const page = pages && Object.values(pages).find(item => item.thumbnail && item.thumbnail.source);
        const wikipediaImage = page && page.thumbnail.source;

        if (!wikipediaImage) {
            console.warn(`No Wikipedia image found for ${artist.name}`);
            return;
        }

        if (!await loadImageSource(image, wikipediaImage)) {
            console.warn(`Unable to load Wikipedia image for ${artist.name}`);
            return;
        }

        image.style.display = '';
        fallback.style.display = 'none';

        try {
            localStorage.setItem(cacheKey, wikipediaImage);
        } catch (error) {
            console.error('Unable to cache artist image:', error);
        }
    } catch (error) {
        console.error(`Unable to fetch Wikipedia image for ${artist.name}:`, error);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('artistSearch');
    const backButton = document.getElementById('backToGenres');

    if (searchInput) {
        searchInput.addEventListener('input', () => {
            renderCategorySelection();
            scheduleDeezerArtistSearch(searchInput.value.trim());
        });
    }
    if (backButton) {
        backButton.addEventListener('click', () => {
            selectedGenre = null;
            searchInput.value = '';
            scheduleDeezerArtistSearch('');
            renderCategorySelection();
        });
    }

    loadArtists();
});
