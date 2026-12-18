const ITUNES_SEARCH_ENDPOINT = 'https://itunes.apple.com/search';
const DEEZER_SEARCH_ENDPOINT = 'https://api.deezer.com/search/track';
let deezerCallbackId = 0;

function normalizeSongTitle(title) {
    return title.normalize('NFKC').trim().toLocaleLowerCase().replace(/\s+/g, ' ');
}

function formatSongDisplayName(rawTitle) {
    if (typeof rawTitle !== 'string') return '';

    let title = rawTitle.trim()
        .replace(/\s*[-–—]\s*From\s+["“][\s\S]*["”]\s*$/i, '')
        .replace(/\s*[-–—]\s*(?:Live|Remastered)(?:\s+\d{4})?\s*$/i, '');

    title = title.replace(/([([])\s*feat\.?\s+([^)\]]+)([)\]])/gi, (match, opening, artists, closing) => {
        const featuredArtists = artists
            .split(/\s*,\s*|\s+(?:&|and)\s+/i)
            .map(artist => artist.trim())
            .filter(Boolean);
        const displayedArtists = featuredArtists.slice(0, 2).join(', ');
        const moreArtists = featuredArtists.length > 2 ? ' & more' : '';
        return `${opening}feat. ${displayedArtists}${moreArtists}${closing}`;
    });

    let trailingTitlePart = title.match(/^(.*?)\s+\(([^()]*)\)$/);
    let trailingSquarePart = title.match(/^(.*?)\s+\[([^\[\]]*)\]$/);
    while (trailingTitlePart || trailingSquarePart) {
        const match = trailingTitlePart || trailingSquarePart;
        const coreTitle = match[1].trim();
        const parenthetical = match[2].trim();
        const isFeatureCredit = /\bfeat\.?\b/i.test(parenthetical);
        const isEditionOrSoundtrack = /\b(?:live|remaster(?:ed)?|deluxe|anniversary|soundtrack|ost|theme song)\b|เพลงประกอบ|ซีรีส์|ละคร|ภาพยนตร์/i
            .test(parenthetical);
        const isLongNonEnglishText = /[^\u0000-\u007F]/.test(parenthetical) && parenthetical.length > 18;
        const isLongSubtitle = parenthetical.length > 32;

        if (!coreTitle || isFeatureCredit || (!isEditionOrSoundtrack && !isLongNonEnglishText && !isLongSubtitle)) {
            break;
        }

        title = coreTitle;
        trailingTitlePart = title.match(/^(.*?)\s+\(([^()]*)\)$/);
        trailingSquarePart = title.match(/^(.*?)\s+\[([^\[\]]*)\]$/);
    }

    return title.trim();
}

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
    const alternateCountry = country === 'US' ? 'TH' : 'US';

    const fetchItunesResults = async (term, countryCode) => {
        const params = new URLSearchParams({
            term,
            attribute: 'artistTerm',
            entity: 'song',
            limit: '50',
            country: countryCode
        });
        const response = await fetch(`${ITUNES_SEARCH_ENDPOINT}?${params}`);

        if (!response.ok) {
            throw new Error(`iTunes Search API returned HTTP ${response.status}`);
        }

        const data = await response.json();
        if (!Array.isArray(data.results)) {
            throw new Error('iTunes Search API returned an invalid response');
        }
        return data.results;
    };

    const mapPlayableItunesSongs = results => {
        const seenTrackNames = new Set();
        return results
            .filter(result =>
                matchesArtistName(result.artistName, artistName) &&
                typeof result.trackName === 'string' &&
                result.trackName.trim() &&
                typeof result.previewUrl === 'string' &&
                result.previewUrl.trim()
            )
            .filter(result => {
                const key = normalizeSongTitle(result.trackName);
                if (seenTrackNames.has(key)) return false;
                seenTrackNames.add(key);
                return true;
            })
            .map(result => ({
                id: result.trackId || `${result.artistId}-${result.trackName}`,
                name: result.trackName.trim(),
                previewUrl: result.previewUrl,
                trackViewUrl: result.trackViewUrl || '',
                artworkUrl: typeof result.artworkUrl100 === 'string'
                    ? result.artworkUrl100.replace(/100x100bb/gi, '300x300bb')
                    : ''
            }));
    };

    let songs = mapPlayableItunesSongs(await fetchItunesResults(artistName, country));

    // Multi-store fallback: retry the alternate country store when the primary
    // store returns fewer than 4 playable previews.
    if (songs.length < 4) {
        try {
            const alternateSongs = mapPlayableItunesSongs(await fetchItunesResults(artistName, alternateCountry));
            if (alternateSongs.length > songs.length) {
                songs = alternateSongs;
            }
        } catch (error) {
            // Alternate store unavailable; keep the primary store results.
        }
    }

    // Secondary fallback: strip trailing punctuation when the exact artist name
    // returns 0 playable tracks (e.g. "Ju!" → "Ju").
    if (songs.length === 0) {
        const strippedName = artistName.replace(/[!?.,;:]+$/, '').trim();
        if (strippedName && strippedName !== artistName) {
            try {
                const strippedSongs = mapPlayableItunesSongs(await fetchItunesResults(strippedName, country));
                if (strippedSongs.length > songs.length) {
                    songs = strippedSongs;
                }
                if (songs.length < 4) {
                    try {
                        const alternateStrippedSongs = mapPlayableItunesSongs(await fetchItunesResults(strippedName, alternateCountry));
                        if (alternateStrippedSongs.length > songs.length) {
                            songs = alternateStrippedSongs;
                        }
                    } catch (error) {
                        // Alternate store unavailable for the stripped query.
                    }
                }
            } catch (error) {
                // Stripped query unavailable; keep the empty result.
            }
        }
    }

    return songs;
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
            const key = normalizeSongTitle(track.title);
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

function requestDeezerArtistTopTracksJsonp(deezerNumericId) {
    return new Promise((resolve, reject) => {
        const callbackName = `deezerTopTracksCallback${Date.now()}${deezerCallbackId++}`;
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
            reject(new Error('Unable to load the Deezer top tracks script'));
        };

        const params = new URLSearchParams({
            limit: '50',
            output: 'jsonp',
            callback: callbackName
        });
        script.src = 'https://api.deezer.com/artist/' + deezerNumericId + '/top?' + params;
        timeoutId = window.setTimeout(() => {
            cleanup();
            reject(new Error('Deezer top tracks request timed out'));
        }, 10000);
        document.head.appendChild(script);
    });
}

async function fetchDeezerArtistTopTracks(deezerNumericId) {
    const tracks = await requestDeezerArtistTopTracksJsonp(deezerNumericId);
    const seenTrackNames = new Set();
    return tracks
        .filter(track =>
            track.artist &&
            typeof track.title === 'string' &&
            track.title.trim() &&
            typeof track.preview === 'string' &&
            track.preview.trim()
        )
        .filter(track => {
            const key = normalizeSongTitle(track.title);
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
    // Direct Deezer artist ID top tracks lookup: bypasses artist-name matching
    // (which fails on punctuation such as "Ju!") for underground, indie, and
    // external artists (deezer-*/itunes-*) by using the Deezer artist ID directly.
    if (options.artistId && /^deezer-(\d+)$/.test(options.artistId)) {
        const deezerNumericId = options.artistId.replace(/^deezer-(\d+)$/, '$1');
        try {
            const deezerTopTracks = await fetchDeezerArtistTopTracks(deezerNumericId);
            if (deezerTopTracks.length >= 1) {
                return deezerTopTracks;
            }
        } catch (error) {
            // Fall through to the iTunes + Deezer search path below.
        }
    }

    let itunesSongs = [];
    let itunesError;

    try {
        itunesSongs = await fetchItunesArtistSongs(artistName, options);
    } catch (error) {
        itunesError = error;
    }

    let deezerSongs = [];
    let deezerError;
    try {
        if (itunesSongs.length < 20) {
            deezerSongs = await fetchDeezerArtistSongs(artistName);
        }
    } catch (error) {
        deezerError = error;
    }

    const songs = [];
    const seenTrackNames = new Set();
    for (const song of [...itunesSongs, ...deezerSongs]) {
        const key = normalizeSongTitle(song.name);
        if (seenTrackNames.has(key)) continue;
        seenTrackNames.add(key);
        songs.push(song);
        if (songs.length === 25) break;
    }

    if (songs.length >= 1) {
        return songs;
    }

    const itunesMessage = itunesError
        ? itunesError.message
        : `Not enough playable iTunes previews for ${artistName} (${itunesSongs.length})`;
    const deezerMessage = deezerError
        ? deezerError.message
        : `Not enough playable Deezer previews for ${artistName} (${deezerSongs.length})`;
    throw new Error(
        `Unable to load enough playable songs for ${artistName}. ` +
        `iTunes: ${itunesMessage}. Deezer: ${deezerMessage}`
    );
}
