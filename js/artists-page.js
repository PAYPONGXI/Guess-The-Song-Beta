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
            'hip-hop': { emoji: '🎤', description: 'Beats, bars, and bold stories.' },
            'emo-rap': { emoji: '🖤', description: 'Raw feelings over melodic beats.' },
            'pop': { emoji: '✨', description: 'Big hooks and unforgettable hits.' },
            'r-b': { emoji: '🌙', description: 'Smooth vocals and soulful grooves.' },
            'rock': { emoji: '🎸', description: 'Anthems powered by electric guitars.' },
            'metal': { emoji: '🤘', description: 'Heavy riffs and thunderous energy.' },
            'grunge': { emoji: '🌧️', description: 'Raw sounds with a rebellious edge.' }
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
            'thai-pop': { emoji: '✨', description: 'Thai hits, fresh hooks, and bright melodies.' },
            'thai-rock': { emoji: '🎸', description: 'Thai anthems powered by electric guitars.' },
            'thai-hip-hop': { emoji: '🎤', description: 'Thai beats, bars, and bold stories.' },
            'thai-r-b': { emoji: '🌙', description: 'Thai vocals and smooth, soulful grooves.' },
            'thai-indie': { emoji: '🌺', description: 'Distinct sounds from Thailand’s indie scene.' }
        }
    }
};
const FAVORITE_GENRES_STORAGE_KEY = 'gts_favorite_genres';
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
                    <span class="genre-card-emoji" aria-hidden="true">${details.emoji}</span>
                    <span class="genre-card-info">
                        <span class="genre-card-name">${genre.name} ${details.emoji}</span>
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

    const matchingGenres = !selectedGenre && selectionGenres
        ? selectionGenres.genres.filter(genre =>
            isArtistSearchMatch(query, [genre.name])
        )
        : [];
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

function renderArtists(artists) {
    const artistsGrid = document.getElementById('artistsGrid');

    artistsGrid.innerHTML = artists.map(artist => `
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
            <h3 class="artist-name">
                ${escapeHtml(artist.name)}
                ${!artist.isExternal || artist.isVerified ? '<span class="artist-verified" aria-label="Verified artist">✓</span>' : ''}
            </h3>
        </a>
    `).join('');

    artistsGrid.querySelectorAll('.artist-card').forEach((card, index) => {
        const image = card.querySelector('.artist-image');
        const fallback = card.querySelector('.artist-fallback');

        const showFallback = () => {
            image.style.display = 'none';
            fallback.style.display = 'flex';
            loadArtistFallbackImage(image, fallback, artists[index]);
        };

        image.addEventListener('error', showFallback, { once: true });
        if (!artists[index].image) showFallback();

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
