const homeSearchInput = document.getElementById('homeSearchInput');
const homeSearchResults = document.getElementById('homeSearchResults');
let homeSearchTimer = null;
let homeSearchRequestId = 0;
let homeSearchRemoteQuery = '';
let homeSearchRemoteArtists = [];
const NON_MUSIC_SEARCH_CATEGORIES = new Set([
    'podcast',
    'spoken word',
    'audiobook',
    "children's music",
    'sound effects'
]);

function isNonMusicSearchResult(result) {
    return ['genre', 'primaryGenreName', 'kind'].some(field => {
        const values = Array.isArray(result[field]) ? result[field] : [result[field]];
        return values.some(value =>
            typeof value === 'string' &&
            NON_MUSIC_SEARCH_CATEGORIES.has(value.trim().toLocaleLowerCase())
        );
    });
}

function createHomeSearchResult(name, label, href, icon, isVerified) {
    const result = document.createElement('a');
    result.className = 'search-result';
    result.href = href;
    result.setAttribute('role', 'option');

    const resultIcon = document.createElement('span');
    resultIcon.className = 'search-result-avatar search-result-avatar-fallback';
    resultIcon.textContent = icon;
    resultIcon.setAttribute('aria-hidden', 'true');

    const info = document.createElement('span');
    info.className = 'search-result-info';

    const resultName = document.createElement('span');
    resultName.className = 'search-result-name';
    resultName.textContent = name;
    if (isVerified) {
        const verifiedBadge = document.createElement('span');
        verifiedBadge.className = 'search-result-verified';
        verifiedBadge.textContent = '✓';
        verifiedBadge.setAttribute('aria-label', 'Verified artist');
        resultName.append(verifiedBadge);
    }
    info.append(resultName);

    const badgeContainer = document.createElement('span');
    badgeContainer.className = 'search-result-badges';

    const badge = document.createElement('span');
    badge.className = 'search-result-badge';
    badge.textContent = label;
    badgeContainer.append(badge);
    info.append(badgeContainer);

    result.append(resultIcon, info);
    return result;
}

function loadHomeSearchImageSource(image, source) {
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

function fetchHomeSearchJsonp(url) {
    return new Promise((resolve, reject) => {
        const callbackName = `gtsHomeSearch${Date.now()}${Math.random().toString(36).slice(2)}`;
        const script = document.createElement('script');
        let timeoutId;

        const cleanup = () => {
            window.clearTimeout(timeoutId);
            script.remove();
            delete window[callbackName];
        };
        const finish = (error, result) => {
            cleanup();
            if (error) {
                reject(error);
            } else {
                resolve(result);
            }
        };

        window[callbackName] = result => {
            if (result && result.error) {
                finish(new Error(`Artist search API returned an error: ${result.error.message || 'unknown error'}`));
                return;
            }
            finish(null, result);
        };
        script.onerror = () => finish(new Error('Artist search JSONP request failed'));
        timeoutId = window.setTimeout(
            () => finish(new Error('Artist search JSONP request timed out')),
            10000
        );
        const separator = url.includes('?') ? '&' : '?';
        script.src = `${url}${separator}callback=${encodeURIComponent(callbackName)}`;
        document.head.appendChild(script);
    });
}

function fetchHomeSearchDeezerArtist(artistName, limit) {
    const resultLimit = limit || 1;
    const url = `https://api.deezer.com/search/artist?q=${encodeURIComponent(artistName)}&limit=${resultLimit}&output=jsonp`;
    return fetchHomeSearchJsonp(url);
}

function fetchHomeSearchItunesArtists(query) {
    const params = new URLSearchParams({
        term: query,
        entity: 'musicArtist',
        limit: '8',
        country: 'US'
    });
    return fetchHomeSearchJsonp(`https://itunes.apple.com/search?${params.toString()}`);
}

function fetchHomeSearchItunesSongs(query) {
    const params = new URLSearchParams({
        term: query,
        entity: 'song',
        limit: '10',
        country: 'US'
    });
    return fetchHomeSearchJsonp(`https://itunes.apple.com/search?${params.toString()}`);
}

function fetchHomeSearchItunesArtwork(artistName, category) {
    const params = new URLSearchParams({
        term: artistName,
        entity: 'song',
        limit: '10',
        country: category === 'thai-pop' ? 'TH' : 'US'
    });
    return fetchHomeSearchJsonp(`https://itunes.apple.com/search?${params.toString()}`);
}

function normalizeHomeSearchArtistName(name) {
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

function findHomeSearchCuratedArtist(name) {
    const normalizedName = normalizeHomeSearchArtistName(name);
    return mockArtists.find(artist =>
        [artist.name, ...(artist.aliases || [])].some(alias =>
            normalizeHomeSearchArtistName(alias) === normalizedName
        )
    );
}

async function searchHomeExternalArtists(query) {
    const [deezerSearch, itunesArtistSearch, itunesSongSearch] = await Promise.allSettled([
        fetchHomeSearchDeezerArtist(query, 8),
        fetchHomeSearchItunesArtists(query),
        fetchHomeSearchItunesSongs(query)
    ]);
    let deezerArtists = [];
    let itunesArtists = [];
    let songArtists = [];

    if (deezerSearch.status === 'fulfilled') {
        const result = deezerSearch.value;
        if (!result || !Array.isArray(result.data)) {
            console.warn('Unable to search Deezer artists:', new Error('Invalid Deezer artist response'));
        } else {
            deezerArtists = result.data
                .filter(artist =>
                    artist &&
                    artist.id &&
                    artist.name &&
                    !isNonMusicSearchResult(artist) &&
                    isArtistSearchMatch(query, [artist.name])
                )
                .map(artist => ({
                    id: `deezer-${artist.id}`,
                    name: artist.name,
                    image: artist.picture_medium || artist.picture_big || '',
                    category: 'international',
                    label: 'สากล',
                    isExternal: true,
                    isVerified: Number(artist.nb_fan) >= 5000
                }));
        }
    } else {
        console.warn('Unable to search Deezer artists; trying iTunes:', deezerSearch.reason);
    }

    if (itunesArtistSearch.status === 'fulfilled') {
        const result = itunesArtistSearch.value;
        if (!result || !Array.isArray(result.results)) {
            console.warn('Unable to search iTunes artists:', new Error('Invalid iTunes artist response'));
        } else {
            itunesArtists = result.results
                .filter(artist =>
                    artist &&
                    artist.artistId &&
                    artist.artistName &&
                    !isNonMusicSearchResult(artist) &&
                    isArtistSearchMatch(query, [artist.artistName])
                )
                .map(artist => ({
                    id: `itunes-${artist.artistId}`,
                    name: artist.artistName,
                    image: artist.artworkUrl100 || '',
                    category: 'international',
                    label: artist.primaryGenreName
                        ? `สากล • ${artist.primaryGenreName}`
                        : 'สากล',
                    isExternal: true
                }));
        }
    } else {
        console.warn('Unable to search iTunes artists:', itunesArtistSearch.reason);
    }

    if (itunesSongSearch.status === 'fulfilled') {
        const result = itunesSongSearch.value;
        if (!result || !Array.isArray(result.results)) {
            console.warn('Unable to search iTunes song titles:', new Error('Invalid iTunes song response'));
        } else {
            const artistsById = new Map();
            result.results.forEach((track, index) => {
                if (
                    !track ||
                    !track.artistId ||
                    !track.artistName ||
                    isNonMusicSearchResult(track) ||
                    !isArtistSearchMatch(query, query.length >= 3
                        ? [track.trackName, track.artistName]
                        : [track.artistName])
                ) return;

                const curatedArtist = findHomeSearchCuratedArtist(track.artistName);
                const key = curatedArtist ? curatedArtist.id : String(track.artistId);
                const existing = artistsById.get(key);
                if (existing) {
                    existing.trackHits += 1;
                    return;
                }

                artistsById.set(key, {
                    artist: curatedArtist
                        ? {
                            ...curatedArtist,
                            label: curatedArtist.category === 'thai-pop'
                                ? 'ไทยสากล'
                                : `สากล • ${(curatedArtist.subGenres || []).join(' • ')}`,
                            isSongMatch: true
                        }
                        : {
                            id: `itunes-${track.artistId}`,
                            name: track.artistName,
                            image: track.artworkUrl100 || '',
                            category: 'international',
                            label: track.trackName
                                ? `สากล • เพลง: ${track.trackName}`
                                : 'สากล',
                            isExternal: true,
                            isSongMatch: true
                        },
                    trackHits: 1,
                    firstResultIndex: index
                });
            });
            songArtists = Array.from(artistsById.values())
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
                                normalizeHomeSearchArtistName(entry.artist.name) ===
                                    normalizeHomeSearchArtistName(query))
                    };
                });
        }
    } else {
        console.warn('Unable to search iTunes song titles:', itunesSongSearch.reason);
    }

    const initialArtists = songArtists.concat(deezerArtists, itunesArtists);
    const fallbackQuery = getVowelFallbackQuery(query);
    let fallbackArtists = [];
    if (!initialArtists.some(artist => artist.isVerified) && fallbackQuery !== query) {
        try {
            const result = await fetchHomeSearchItunesArtists(fallbackQuery);
            if (!result || !Array.isArray(result.results)) {
                console.warn('Unable to search fallback iTunes artists:', new Error('Invalid iTunes artist response'));
            } else {
                fallbackArtists = result.results
                    .filter(artist =>
                        artist &&
                        artist.artistId &&
                        artist.artistName &&
                        !isNonMusicSearchResult(artist) &&
                        isArtistSearchMatch(fallbackQuery, [artist.artistName])
                    )
                    .map(artist => ({
                        id: `itunes-${artist.artistId}`,
                        name: artist.artistName,
                        image: artist.artworkUrl100 || '',
                        category: 'international',
                        label: artist.primaryGenreName
                            ? `สากล • ${artist.primaryGenreName}`
                            : 'สากล',
                        isExternal: true
                    }));
            }
        } catch (error) {
            console.warn('Unable to search fallback iTunes artists:', error);
        }
    }
    const fallbackArtistNames = new Set(fallbackArtists.map(artist =>
        normalizeHomeSearchArtistName(artist.name)
    ));

    const artistsByName = new Map();
    initialArtists.concat(fallbackArtists).forEach(artist => {
        const normalizedName = normalizeHomeSearchArtistName(artist.name);
        if (!normalizedName) return;

        const existingArtist = artistsByName.get(normalizedName);
        if (existingArtist) {
            if (artist.isVerified) existingArtist.isVerified = true;
            return;
        }
        artistsByName.set(normalizedName, artist);
    });
    return Array.from(artistsByName.values()).sort((a, b) =>
        Number(Boolean(b.isVerified)) - Number(Boolean(a.isVerified)) ||
        Number(fallbackArtistNames.has(normalizeHomeSearchArtistName(b.name))) -
            Number(fallbackArtistNames.has(normalizeHomeSearchArtistName(a.name)))
    );
}

async function loadHomeSearchArtistImage(image, fallback, artist) {
    const cacheKey = `artist_real_photo_v4_${artist.id}`;
    let cachedImage;

    image.loading = 'eager';

    try {
        cachedImage = localStorage.getItem(cacheKey);
    } catch (error) {
        console.error('Unable to read cached artist image:', error);
    }

    if (cachedImage) {
        if (await loadHomeSearchImageSource(image, cachedImage)) {
            fallback.replaceWith(image);
            return;
        }

        try {
            localStorage.removeItem(cacheKey);
        } catch (error) {
            console.error('Unable to remove invalid cached artist image:', error);
        }
    }

    try {
        const result = await fetchHomeSearchDeezerArtist(artist.name);
        const deezerArtist = result && result.data && (
            result.data.find(item =>
                item.name &&
                normalizeHomeSearchArtistName(item.name) ===
                    normalizeHomeSearchArtistName(artist.name)
            ) || result.data[0]
        );
        const deezerImage = deezerArtist &&
            (deezerArtist.picture_medium || deezerArtist.picture_big);

        if (deezerImage && await loadHomeSearchImageSource(image, deezerImage)) {
            fallback.replaceWith(image);
            try {
                localStorage.setItem(cacheKey, deezerImage);
            } catch (error) {
                console.error('Unable to cache artist image:', error);
            }
            return;
        }

        console.warn(
            deezerImage
                ? `Unable to load Deezer image for ${artist.name}`
                : `No Deezer image found for ${artist.name}`
        );
    } catch (error) {
        console.error(`Unable to fetch Deezer image for ${artist.name}:`, error);
    }

    try {
        const result = await fetchHomeSearchItunesArtwork(artist.name, artist.category);
        if (!result || !Array.isArray(result.results)) {
            throw new Error('Invalid iTunes artwork response');
        }

        const normalizedName = normalizeHomeSearchArtistName(artist.name);
        const matchingArtist = result.results.find(item =>
            typeof item.artistName === 'string' &&
            normalizeHomeSearchArtistName(item.artistName).includes(normalizedName) &&
            typeof item.artworkUrl100 === 'string'
        );
        const itunesImage = matchingArtist
            ? matchingArtist.artworkUrl100.replace(/\d+x\d+bb/gi, '300x300bb')
            : '';

        if (itunesImage && await loadHomeSearchImageSource(image, itunesImage)) {
            fallback.replaceWith(image);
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

        if (!await loadHomeSearchImageSource(image, wikipediaImage)) {
            console.warn(`Unable to load Wikipedia image for ${artist.name}`);
            return;
        }

        fallback.replaceWith(image);
        try {
            localStorage.setItem(cacheKey, wikipediaImage);
        } catch (error) {
            console.error('Unable to cache artist image:', error);
        }
    } catch (error) {
        console.error(`Unable to fetch Wikipedia image for ${artist.name}:`, error);
    }
}

function attachHomeSearchArtistImage(artistResult, artist) {
    const avatar = document.createElement('img');
    const fallback = artistResult.querySelector('.search-result-avatar-fallback');

    avatar.className = 'search-result-avatar';
    avatar.alt = '';
    avatar.loading = 'lazy';
    avatar.addEventListener('error', () => {
        avatar.replaceWith(fallback);
        loadHomeSearchArtistImage(avatar, fallback, artist);
    }, { once: true });

    if (!artist.image) {
        loadHomeSearchArtistImage(avatar, fallback, artist);
        return;
    }

    fallback.replaceWith(avatar);
    avatar.src = artist.image;
}

function getHomeSearchLocalMatches(query) {
    const subGenres = Array.from(new Set(
        mockArtists.flatMap(artist => artist.subGenres || [])
    ));
    const matchingSubGenres = subGenres
        .filter(subGenre => isArtistSearchMatch(query, [subGenre]))
        .map(subGenre => ({
            type: 'genre',
            artist: mockArtists.find(artist => (artist.subGenres || []).includes(subGenre)),
            name: subGenre,
            label: 'แนวเพลงสากล'
        }));
    const matchingArtists = mockArtists
        .filter(artist => isArtistSearchMatch(query, [
            artist.name,
            ...(artist.aliases || []),
            ...(artist.subGenres || [])
        ]))
        .map(artist => ({
            type: 'artist',
            artist,
            name: artist.name,
            label: artist.category === 'thai-pop'
                ? 'ไทยสากล'
                : `สากล • ${(artist.subGenres || []).join(' • ')}`
        }));
    return matchingArtists.concat(matchingSubGenres).slice(0, 8);
}

function renderHomeSearchResults() {
    const rawQuery = homeSearchInput.value.trim();
    const query = rawQuery.toLocaleLowerCase();
    homeSearchResults.replaceChildren();

    if (!query) {
        homeSearchResults.hidden = true;
        return;
    }

    const localMatches = getHomeSearchLocalMatches(query);
    const remoteArtists = homeSearchRemoteQuery === rawQuery
        ? homeSearchRemoteArtists
        : [];
    const songMatchedCuratedArtists = remoteArtists.filter(artist =>
        artist.isSongMatch && !artist.isExternal
    );
    const localArtistNames = new Set(mockArtists.flatMap(artist =>
        [artist.name, ...(artist.aliases || [])].map(normalizeHomeSearchArtistName)
    ));
    const seenNames = new Set(localArtistNames);
    const uniqueRemoteArtists = remoteArtists.filter(artist => {
        const normalizedName = normalizeHomeSearchArtistName(artist.name);
        if (!normalizedName || seenNames.has(normalizedName)) return false;
        seenNames.add(normalizedName);
        return true;
    });
    const songMatchedNames = new Set(songMatchedCuratedArtists.map(artist =>
        normalizeHomeSearchArtistName(artist.name)
    ));
    const songMatchedResults = songMatchedCuratedArtists.map(artist => ({
        type: 'artist',
        artist,
        name: artist.name,
        label: artist.label
    }));
    const otherLocalMatches = localMatches.filter(match =>
        match.type !== 'artist' || !songMatchedNames.has(normalizeHomeSearchArtistName(match.name))
    );
    const matches = songMatchedResults.concat(otherLocalMatches, uniqueRemoteArtists.map(artist => ({
        type: 'artist',
        artist,
        name: artist.name,
        label: artist.label
    })));

    homeSearchResults.hidden = false;

    if (!matches.length) {
        const emptyMessage = document.createElement('div');
        emptyMessage.className = 'search-dropdown-empty';
        emptyMessage.textContent = 'ไม่พบศิลปินหรือแนวเพลงที่ค้นหา';
        homeSearchResults.append(emptyMessage);
        return;
    }

    matches.forEach(match => {
        if (match.type === 'genre') {
            const genreResult = createHomeSearchResult(
                match.name,
                match.label,
                'international.html',
                '🎵',
                false
            );
            attachHomeSearchArtistImage(genreResult, match.artist);
            homeSearchResults.append(genreResult);
            return;
        }

        const artistResult = createHomeSearchResult(
            match.name,
            match.label,
            match.artist.isExternal
                ? `game.html?${new URLSearchParams({
                    artist: match.artist.id,
                    artistName: match.artist.name,
                    artistCategory: match.artist.category,
                    artistImage: match.artist.image
                }).toString()}`
                : `game.html?artist=${encodeURIComponent(match.artist.id)}`,
            match.artist.name.charAt(0),
            !match.artist.isExternal || match.artist.isVerified
        );
        attachHomeSearchArtistImage(artistResult, match.artist);
        homeSearchResults.append(artistResult);
    });
}

function scheduleHomeExternalArtistSearch(query) {
    window.clearTimeout(homeSearchTimer);
    const requestId = ++homeSearchRequestId;
    homeSearchRemoteQuery = '';
    homeSearchRemoteArtists = [];

    if (normalizeHomeSearchArtistName(query).length < 2) {
        renderHomeSearchResults();
        return;
    }

    homeSearchTimer = window.setTimeout(async () => {
        try {
            const artists = await searchHomeExternalArtists(query);
            if (
                requestId !== homeSearchRequestId ||
                homeSearchInput.value.trim() !== query
            ) return;
            homeSearchRemoteQuery = query;
            homeSearchRemoteArtists = artists;
            renderHomeSearchResults();
        } catch (error) {
            if (requestId !== homeSearchRequestId) return;
            console.error('Unable to search external artists:', error);
            renderHomeSearchResults();
        }
    }, 250);
}

function submitHomeSearch() {
    if (!homeSearchInput.value.trim()) {
        homeSearchInput.focus();
        return;
    }

    renderHomeSearchResults();
    const firstResult = homeSearchResults.querySelector('a');
    if (firstResult) {
        firstResult.click();
    }
}

homeSearchInput.addEventListener('input', () => {
    renderHomeSearchResults();
    scheduleHomeExternalArtistSearch(homeSearchInput.value.trim());
});
homeSearchInput.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
        homeSearchResults.hidden = true;
    } else if (event.key === 'Enter') {
        event.preventDefault();
        submitHomeSearch();
    }
});

const homeSearchButton = document.querySelector('.search-bar button[type="submit"]');
homeSearchButton.addEventListener('click', event => {
    event.preventDefault();
    submitHomeSearch();
});

document.addEventListener('click', event => {
    if (!event.target.closest('.search-bar')) {
        homeSearchResults.hidden = true;
    }
});
