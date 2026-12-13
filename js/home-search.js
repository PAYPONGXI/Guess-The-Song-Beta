const homeSearchInput = document.getElementById('homeSearchInput');
const homeSearchResults = document.getElementById('homeSearchResults');
let homeSearchTimer = null;
let homeSearchRequestId = 0;
let homeSearchRemoteQuery = '';
let homeSearchRemoteArtists = [];

function createHomeSearchResult(name, label, href, icon) {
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
    return String(name)
        .replace(/\([^)]*\)/g, ' ')
        .normalize('NFKC')
        .toLocaleLowerCase()
        .replace(/[^\p{L}\p{N}]/gu, '');
}

async function searchHomeExternalArtists(query) {
    const normalizedQuery = normalizeHomeSearchArtistName(query);
    try {
        const result = await fetchHomeSearchDeezerArtist(query, 8);
        if (!result || !Array.isArray(result.data)) {
            throw new Error('Invalid Deezer artist response');
        }
        const artists = result.data
            .filter(artist =>
                artist &&
                artist.id &&
                artist.name &&
                normalizeHomeSearchArtistName(artist.name).includes(normalizedQuery)
            )
            .map(artist => ({
                id: `deezer-${artist.id}`,
                name: artist.name,
                image: artist.picture_medium || artist.picture_big || '',
                category: 'international',
                label: 'สากล',
                isExternal: true
            }));
        if (artists.length) return artists;
        throw new Error('No Deezer artists found');
    } catch (deezerError) {
        console.warn('Unable to search Deezer artists; trying iTunes:', deezerError);
    }

    const result = await fetchHomeSearchItunesArtists(query);
    if (!result || !Array.isArray(result.results)) {
        throw new Error('Invalid iTunes artist response');
    }

    return result.results
        .filter(artist =>
            artist &&
            artist.artistId &&
            artist.artistName &&
            normalizeHomeSearchArtistName(artist.artistName).includes(normalizedQuery)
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
        .filter(subGenre => subGenre.toLocaleLowerCase().includes(query))
        .map(subGenre => ({
            type: 'genre',
            artist: mockArtists.find(artist => (artist.subGenres || []).includes(subGenre)),
            name: subGenre,
            label: 'แนวเพลงสากล'
        }));
    const matchingArtists = mockArtists
        .filter(artist =>
            artist.name.toLocaleLowerCase().includes(query) ||
            (artist.subGenres || []).some(subGenre => subGenre.toLocaleLowerCase().includes(query))
        )
        .map(artist => ({
            type: 'artist',
            artist,
            name: artist.name,
            label: artist.category === 'thai-pop'
                ? 'ไทยสากล'
                : `สากล • ${(artist.subGenres || []).join(' • ')}`
        }));
    return matchingSubGenres.concat(matchingArtists).slice(0, 8);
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
    const localArtistNames = new Set(mockArtists.map(artist =>
        normalizeHomeSearchArtistName(artist.name)
    ));
    const seenNames = new Set(localArtistNames);
    const uniqueRemoteArtists = remoteArtists.filter(artist => {
        const normalizedName = normalizeHomeSearchArtistName(artist.name);
        if (!normalizedName || seenNames.has(normalizedName)) return false;
        seenNames.add(normalizedName);
        return true;
    });
    const matches = localMatches.concat(uniqueRemoteArtists.map(artist => ({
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
                '🎵'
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
            match.artist.name.charAt(0)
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
