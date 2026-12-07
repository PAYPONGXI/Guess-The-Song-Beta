// Shared loading/rendering logic for the artist selection pages
const ARTIST_IMAGE_CACHE_PREFIX = 'artist_real_photo_v4_';
const INTERNATIONAL_GENRES = ['Hip-Hop', 'Emo Rap', 'Pop', 'R&B', 'Rock', 'Metal', 'Grunge'];
const GENRE_DETAILS = {
    'Hip-Hop': { emoji: '🎤', description: 'Beats, bars, and bold stories.' },
    'Emo Rap': { emoji: '🖤', description: 'Raw feelings over melodic beats.' },
    'Pop': { emoji: '✨', description: 'Big hooks and unforgettable hits.' },
    'R&B': { emoji: '🌙', description: 'Smooth vocals and soulful grooves.' },
    'Rock': { emoji: '🎸', description: 'Anthems powered by electric guitars.' },
    'Metal': { emoji: '🤘', description: 'Heavy riffs and thunderous energy.' },
    'Grunge': { emoji: '🌧️', description: 'Raw sounds with a rebellious edge.' }
};
const FAVORITE_GENRES_STORAGE_KEY = 'gts_favorite_genres';
let internationalArtists = [];
let selectedInternationalGenre = null;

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
    return artists.filter(artist =>
        artist.category === category ||
        (artist.subGenres && artist.subGenres.some(subGenre => subGenre.toLowerCase() === category.toLowerCase()))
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

        if (category === 'international' && genreGrid && document.getElementById('artistSearch')) {
            internationalArtists = artists;
            renderInternationalSelection();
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

function renderInternationalSelection() {
    const searchInput = document.getElementById('artistSearch');
    const backButton = document.getElementById('backToGenres');
    const genreGrid = document.getElementById('genreGrid');
    const artistsGrid = document.getElementById('artistsGrid');
    const genreResultsTitle = document.getElementById('genreResultsTitle');
    const artistResultsTitle = document.getElementById('artistResultsTitle');
    const emptySearchState = document.getElementById('emptySearchState');
    const query = searchInput.value.trim().toLocaleLowerCase();

    genreGrid.style.display = 'none';
    artistsGrid.style.display = 'none';
    genreResultsTitle.style.display = 'none';
    artistResultsTitle.style.display = 'none';
    emptySearchState.style.display = 'none';
    backButton.hidden = !selectedInternationalGenre;

    if (selectedInternationalGenre) {
        const genreArtists = internationalArtists.filter(artist =>
            artist.subGenres && artist.subGenres.includes(selectedInternationalGenre)
        );
        const filteredArtists = filterArtistsByName(genreArtists, query);

        artistsGrid.style.display = 'grid';
        artistResultsTitle.textContent = `Artists in ${selectedInternationalGenre}`;
        artistResultsTitle.style.display = 'block';
        renderArtists(filteredArtists);
        emptySearchState.textContent = 'No matching artists found.';
        emptySearchState.style.display = filteredArtists.length ? 'none' : 'block';
        return;
    }

    const matchingGenres = INTERNATIONAL_GENRES.filter(genre =>
        genre.toLocaleLowerCase().includes(query)
    );
    const matchingArtists = query ? filterArtistsByName(internationalArtists, query) : [];

    if (matchingGenres.length) {
        genreResultsTitle.textContent = query ? 'Matching sub-genres' : 'Choose a sub-genre';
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

    emptySearchState.textContent = 'No matching genres or artists found.';
    emptySearchState.style.display = matchingGenres.length || matchingArtists.length ? 'none' : 'block';
}

function filterArtistsByName(artists, query) {
    if (!query) return artists;
    return artists.filter(artist => artist.name.toLocaleLowerCase().includes(query));
}

function renderGenres(genres) {
    const genreGrid = document.getElementById('genreGrid');
    const favoriteGenres = getFavoriteGenres();

    genreGrid.innerHTML = genres.map(genre => {
        const details = GENRE_DETAILS[genre];
        const genreArtists = internationalArtists
            .filter(artist => artist.subGenres && artist.subGenres.includes(genre))
            .slice(0, 3);
        const isFavorite = favoriteGenres.includes(genre);

        return `
            <article class="genre-card genre-card--${genre.toLowerCase().replace(/[^a-z0-9]+/g, '-')}" data-genre="${genre}">
                <button class="genre-card-main" type="button" aria-label="Browse ${genre} artists">
                    <span class="genre-card-emoji" aria-hidden="true">${details.emoji}</span>
                    <span class="genre-card-info">
                        <span class="genre-card-name">${genre} ${details.emoji}</span>
                        <span class="genre-card-description">${details.description}</span>
                    </span>
                </button>
                <button
                    class="genre-favorite${isFavorite ? ' is-favorite' : ''}"
                    type="button"
                    aria-label="${isFavorite ? 'Remove' : 'Add'} ${genre} ${isFavorite ? 'from' : 'to'} favorites"
                    aria-pressed="${isFavorite}"
                >♥</button>
                <div class="genre-card-avatars" aria-label="Artists in ${genre}">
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
            selectedInternationalGenre = card.dataset.genre;
            document.getElementById('artistSearch').value = '';
            renderInternationalSelection();
        });

        card.querySelectorAll('.genre-avatar img').forEach(image => {
            const artist = internationalArtists.find(item => item.id === image.dataset.artistId);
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
            const genre = card.dataset.genre;
            const favorites = getFavoriteGenres();
            const isFavorite = favorites.includes(genre);
            const updatedFavorites = isFavorite
                ? favorites.filter(favorite => favorite !== genre)
                : [...favorites, genre];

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
        <a href="game.html?artist=${encodeURIComponent(artist.id)}" class="artist-card">
            <div class="artist-image-container">
                <img
                    ${artist.image ? `src="${artist.image}"` : ''}
                    alt="${artist.name}"
                    class="artist-image"
                    loading="lazy"
                >
                <div class="artist-fallback" style="display: ${artist.image ? 'none' : 'flex'};">
                    ${artist.name.charAt(0)}
                </div>
            </div>
            <h3 class="artist-name">${artist.name}</h3>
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
            if (error) {
                reject(error);
            } else {
                resolve(result);
            }
        };

        window[callbackName] = result => finish(null, result);
        script.onerror = () => finish(new Error('Deezer JSONP request failed'));
        timeoutId = window.setTimeout(
            () => finish(new Error('Deezer JSONP request timed out')),
            10000
        );
        script.src = `https://api.deezer.com/search/artist?q=${encodeURIComponent(artistName)}&output=jsonp&callback=${encodeURIComponent(callbackName)}`;
        document.head.appendChild(script);
    });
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
        const deezerImage = result.data && result.data[0] && result.data[0].picture_big;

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
        searchInput.addEventListener('input', renderInternationalSelection);
    }
    if (backButton) {
        backButton.addEventListener('click', () => {
            selectedInternationalGenre = null;
            searchInput.value = '';
            renderInternationalSelection();
        });
    }

    loadArtists();
});
