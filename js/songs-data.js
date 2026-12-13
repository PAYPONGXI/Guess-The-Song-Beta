const ITUNES_SEARCH_ENDPOINT = 'https://itunes.apple.com/search';
const DEEZER_SEARCH_ENDPOINT = 'https://api.deezer.com/search/track';
let deezerCallbackId = 0;

function matchesArtistName(candidateName, artistName) {
    if (typeof candidateName !== 'string') return false;

    const candidate = candidateName.trim();
    const requested = artistName.trim();
    if (requested.toLocaleLowerCase() === 'lisa') {
        return candidate.toLocaleLowerCase() === 'lisa' && candidate !== 'LiSA';
    }

    return candidate.toLocaleLowerCase().includes(requested.toLocaleLowerCase());
}

async function fetchItunesArtistSongs(artistName, options = {}) {
    const country = options.country ||
        (options.category === 'thai-pop' || artistName.trim().toLocaleLowerCase() === 'lisa' ? 'TH' : 'US');
    const params = new URLSearchParams({
        term: artistName,
        attribute: 'artistTerm',
        entity: 'song',
        limit: '20',
        country
    });
    const response = await fetch(`${ITUNES_SEARCH_ENDPOINT}?${params}`);

    if (!response.ok) {
        throw new Error(`iTunes Search API returned HTTP ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data.results)) {
        throw new Error('iTunes Search API returned an invalid response');
    }

    const seenTrackNames = new Set();
    return data.results
        .filter(result =>
            matchesArtistName(result.artistName, artistName) &&
            typeof result.trackName === 'string' &&
            result.trackName.trim() &&
            typeof result.previewUrl === 'string' &&
            result.previewUrl.trim()
        )
        .filter(result => {
            const key = result.trackName.trim().toLocaleLowerCase();
            if (seenTrackNames.has(key)) return false;
            seenTrackNames.add(key);
            return true;
        })
        .map(result => ({
            id: result.trackId || `${result.artistId}-${result.trackName}`,
            name: result.trackName.trim(),
            previewUrl: result.previewUrl,
            artworkUrl: typeof result.artworkUrl100 === 'string'
                ? result.artworkUrl100.replace(/100x100bb/gi, '300x300bb')
                : ''
        }));
}

function requestDeezerJsonp(artistName) {
    return new Promise((resolve, reject) => {
        const callbackName = `deezerSearchCallback${Date.now()}${deezerCallbackId++}`;
        const script = document.createElement('script');
        let timeoutId;

        const cleanup = () => {
            window.clearTimeout(timeoutId);
            script.remove();
            delete window[callbackName];
        };

        window[callbackName] = data => {
            cleanup();
            if (data && data.error) {
                reject(new Error(`Deezer API returned an error: ${data.error.message || 'unknown error'}`));
                return;
            }
            if (!data || !Array.isArray(data.data)) {
                reject(new Error('Deezer API returned an invalid response'));
                return;
            }
            resolve(data.data);
        };

        script.onerror = () => {
            cleanup();
            reject(new Error('Unable to load the Deezer Search API script'));
        };

        const params = new URLSearchParams({
            q: `artist:"${artistName}"`,
            limit: '20',
            output: 'jsonp',
            callback: callbackName
        });
        script.src = `${DEEZER_SEARCH_ENDPOINT}?${params}`;
        timeoutId = window.setTimeout(() => {
            cleanup();
            reject(new Error('Deezer Search API request timed out'));
        }, 10000);
        document.head.appendChild(script);
    });
}

async function fetchDeezerArtistSongs(artistName) {
    const tracks = await requestDeezerJsonp(artistName);
    const seenTrackNames = new Set();
    return tracks
        .filter(track =>
            track.artist &&
            matchesArtistName(track.artist.name, artistName) &&
            typeof track.title === 'string' &&
            track.title.trim() &&
            typeof track.preview === 'string' &&
            track.preview.trim()
        )
        .filter(track => {
            const key = track.title.trim().toLocaleLowerCase();
            if (seenTrackNames.has(key)) return false;
            seenTrackNames.add(key);
            return true;
        })
        .map(track => ({
            id: track.id || track.title,
            name: track.title.trim(),
            previewUrl: track.preview,
            artworkUrl: track.album && typeof track.album.cover_big === 'string'
                ? track.album.cover_big
                : ''
        }));
}

async function fetchArtistSongs(artistName, options = {}) {
    let itunesError;

    try {
        const itunesSongs = await fetchItunesArtistSongs(artistName, options);
        if (itunesSongs.length >= 4) {
            return itunesSongs;
        }
        itunesError = new Error(`Not enough playable iTunes previews for ${artistName}`);
    } catch (error) {
        itunesError = error;
    }

    try {
        const deezerSongs = await fetchDeezerArtistSongs(artistName);
        if (deezerSongs.length < 4) {
            throw new Error(`Not enough playable Deezer previews for ${artistName}`);
        }
        return deezerSongs;
    } catch (error) {
        throw new Error(
            `Unable to load enough playable songs for ${artistName}. ` +
            `iTunes: ${itunesError.message}. Deezer: ${error.message}`
        );
    }
}
