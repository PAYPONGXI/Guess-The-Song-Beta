(function () {
    const deck = document.getElementById('heroCardDeck');

    if (!deck) return;

    if (typeof mockArtists === 'undefined' || !Array.isArray(mockArtists) || mockArtists.length === 0) {
        console.error('Unable to initialize the hero artist deck: artist data is missing.');
        return;
    }

    const artists = mockArtists.slice();
    const cardsByArtist = new Map();
    const exitTimeouts = new Map();
    const fallbackGradient = 'linear-gradient(135deg, #302b63 0%, #24243e 55%, #0f0c29 100%)';
    let centerIndex = 0;
    const shownArtistIds = new Set();
    const imagePreloads = new Map();
    const fallbackImagePromises = new Map();
    let nextDeezerRequestAt = 0;
    let autoplayTimeout;
    let isHovered = false;
    let activePointerId = null;
    let swipeStartX = 0;
    let suppressClick = false;
    let suppressClickTimeout;

    function shuffle(items) {
        for (let index = items.length - 1; index > 0; index -= 1) {
            const randomIndex = Math.floor(Math.random() * (index + 1));
            [items[index], items[randomIndex]] = [items[randomIndex], items[index]];
        }
    }

    shuffle(artists);
    shownArtistIds.add(artists[centerIndex].id);

    function getWrappedIndex(index) {
        return (index + artists.length) % artists.length;
    }

    function setCenter(index) {
        centerIndex = index;
        shownArtistIds.add(artists[centerIndex].id);
        renderDeck();
        scheduleAutoplay();
    }

    function preloadImage(source) {
        if (!source) return Promise.resolve(false);
        if (imagePreloads.has(source)) return imagePreloads.get(source);

        const preload = new Promise(resolve => {
            const image = new Image();
            image.onload = () => resolve(true);
            image.onerror = () => resolve(false);
            image.src = source;
        });
        imagePreloads.set(source, preload);
        return preload;
    }

    function getCachedArtistImage(artist) {
        try {
            return localStorage.getItem(`artist_real_photo_v4_${artist.id}`);
        } catch (error) {
            console.error('Unable to read cached artist image:', error);
            return null;
        }
    }

    function removeCachedArtistImage(artist) {
        try {
            localStorage.removeItem(`artist_real_photo_v4_${artist.id}`);
        } catch (error) {
            console.error('Unable to remove invalid cached artist image:', error);
        }
    }

    function cacheArtistImage(artist, source) {
        try {
            localStorage.setItem(`artist_real_photo_v4_${artist.id}`, source);
        } catch (error) {
            console.error('Unable to cache artist image:', error);
        }
    }

    async function fetchDeezerArtist(artistName) {
        const requestAt = Math.max(Date.now(), nextDeezerRequestAt);
        nextDeezerRequestAt = requestAt + 150;
        await new Promise(resolve => window.setTimeout(resolve, requestAt - Date.now()));

        return new Promise((resolve, reject) => {
            const callbackName = `gtsHeroDeezer${Date.now()}${Math.random().toString(36).slice(2)}`;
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
                } else if (result && result.error) {
                    reject(new Error(`Deezer API returned an error: ${result.error.message || 'unknown error'}`));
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

    function resolveFallbackArtistImage(artist) {
        if (artist.image) return Promise.resolve(null);
        if (fallbackImagePromises.has(artist.id)) return fallbackImagePromises.get(artist.id);

        const lookup = (async () => {
            const cachedImage = getCachedArtistImage(artist);
            if (cachedImage) {
                if (await preloadImage(cachedImage)) return cachedImage;
                removeCachedArtistImage(artist);
            }

            try {
                const result = await fetchDeezerArtist(artist.name);
                const deezerImage = result && result.data && result.data[0] && result.data[0].picture_big;
                if (deezerImage && await preloadImage(deezerImage)) {
                    cacheArtistImage(artist, deezerImage);
                    return deezerImage;
                }
                console.warn(`No usable Deezer image found for ${artist.name}`);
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
                if (wikipediaImage && await preloadImage(wikipediaImage)) {
                    cacheArtistImage(artist, wikipediaImage);
                    return wikipediaImage;
                }
                console.warn(`No usable Wikipedia image found for ${artist.name}`);
            } catch (error) {
                console.error(`Unable to fetch Wikipedia image for ${artist.name}:`, error);
            }

            return null;
        })();
        fallbackImagePromises.set(artist.id, lookup);
        return lookup;
    }

    function preloadArtistImage(artist) {
        if (!artist.image) {
            return resolveFallbackArtistImage(artist).then(Boolean);
        }

        const cachedImage = getCachedArtistImage(artist);
        if (cachedImage) {
            return preloadImage(cachedImage).then(loaded => {
                if (loaded) return true;
                removeCachedArtistImage(artist);
                return preloadImage(artist.image);
            });
        }
        return preloadImage(artist.image);
    }

    function loadArtistImage(image, artist) {
        const sources = [];

        const cachedImage = getCachedArtistImage(artist);
        if (cachedImage) sources.push(cachedImage);

        if (artist.image && !sources.includes(artist.image)) sources.push(artist.image);

        let fallbackAttempted = false;
        const loadFallback = () => {
            if (fallbackAttempted || artist.image) {
                image.hidden = true;
                return;
            }

            fallbackAttempted = true;
            resolveFallbackArtistImage(artist).then(source => {
                if (source) {
                    image.hidden = false;
                    image.src = source;
                } else {
                    image.hidden = true;
                }
            });
        };

        image.onerror = function () {
            const nextSource = sources.shift();
            if (nextSource) {
                image.src = nextSource;
            } else {
                loadFallback();
            }
        };

        const firstSource = sources.shift();
        image.hidden = !firstSource && Boolean(artist.image);
        if (firstSource) {
            image.src = firstSource;
        } else {
            loadFallback();
        }
    }

    function createCard(artist) {
        const card = document.createElement('button');
        const image = document.createElement('img');
        const category = document.createElement('span');
        const name = document.createElement('span');

        card.type = 'button';
        card.dataset.artistId = artist.id;
        image.className = 'hero-deck-image';
        image.alt = '';
        image.setAttribute('aria-hidden', 'true');
        image.draggable = false;
        category.className = 'hero-deck-category';
        name.className = 'hero-deck-name';
        card.append(image, category, name);
        card.addEventListener('click', function () {
            const selectedIndex = artists.findIndex(item => item.id === card.dataset.artistId);
            if (selectedIndex === centerIndex) return;

            if (
                selectedIndex === getWrappedIndex(centerIndex - 1) ||
                selectedIndex === getWrappedIndex(centerIndex + 1)
            ) {
                setCenter(selectedIndex);
            }
        });

        card.style.backgroundImage = fallbackGradient;
        loadArtistImage(image, artist);
        return card;
    }

    function renderDeck() {
        const activeArtists = [
            artists[getWrappedIndex(centerIndex - 1)],
            artists[centerIndex],
            artists[getWrappedIndex(centerIndex + 1)]
        ];
        const activeIds = new Set(activeArtists.map(artist => artist.id));

        cardsByArtist.forEach((card, artistId) => {
            if (!activeIds.has(artistId) && !exitTimeouts.has(artistId)) {
                card.className = 'hero-deck-card is-exit';
                exitTimeouts.set(artistId, window.setTimeout(function () {
                    if (cardsByArtist.get(artistId) === card && card.classList.contains('is-exit')) {
                        card.remove();
                        cardsByArtist.delete(artistId);
                    }
                    exitTimeouts.delete(artistId);
                }, 550));
            }
        });

        activeArtists.forEach((artist, index) => {
            let card = cardsByArtist.get(artist.id);
            const isNewCard = !card;
            if (!card) {
                card = createCard(artist);
                card.className = 'hero-deck-card is-enter';
                cardsByArtist.set(artist.id, card);
                deck.append(card);
            }

            if (exitTimeouts.has(artist.id)) {
                window.clearTimeout(exitTimeouts.get(artist.id));
                exitTimeouts.delete(artist.id);
            }

            const position = index === 0 ? 'left' : index === 1 ? 'center' : 'right';
            if (isNewCard) {
                window.requestAnimationFrame(function () {
                    if (cardsByArtist.get(artist.id) === card && card.classList.contains('is-enter')) {
                        card.className = `hero-deck-card is-${position}`;
                    }
                });
            } else {
                card.className = `hero-deck-card is-${position}`;
            }
            card.setAttribute(
                'aria-label',
                position === 'center'
                    ? artist.name
                    : `แสดง ${artist.name} ตรงกลาง`
            );
            card.querySelector('.hero-deck-category').textContent =
                artist.category === 'thai-pop'
                    ? 'ไทยสากล'
                    : `สากล${artist.subGenres && artist.subGenres.length ? ` • ${artist.subGenres.join(' • ')}` : ''}`;
            card.querySelector('.hero-deck-name').textContent = artist.name;
        });
    }

    function scheduleAutoplay() {
        window.clearTimeout(autoplayTimeout);
        if (isHovered) return;

        autoplayTimeout = window.setTimeout(function () {
            let nextIndex = -1;
            for (let offset = 1; offset < artists.length; offset += 1) {
                const candidateIndex = getWrappedIndex(centerIndex + offset);
                if (!shownArtistIds.has(artists[candidateIndex].id)) {
                    nextIndex = candidateIndex;
                    break;
                }
            }

            if (nextIndex === -1) {
                const previousArtist = artists[centerIndex];
                shuffle(artists);
                if (artists.length > 1 && artists[0].id === previousArtist.id) {
                    [artists[0], artists[1]] = [artists[1], artists[0]];
                }
                nextIndex = 0;
                shownArtistIds.clear();
            }

            const startingCenterIndex = centerIndex;
            preloadArtistImage(artists[nextIndex]).then(() => {
                if (isHovered || centerIndex !== startingCenterIndex) return;

                centerIndex = nextIndex;
                shownArtistIds.add(artists[centerIndex].id);
                renderDeck();
                scheduleAutoplay();
            });
        }, 3500);
    }

    deck.addEventListener('pointerdown', function (event) {
        if (!event.isPrimary || event.button !== 0) return;

        activePointerId = event.pointerId;
        swipeStartX = event.clientX;
        window.clearTimeout(suppressClickTimeout);
        suppressClick = false;
    });

    window.addEventListener('pointerup', function (event) {
        if (event.pointerId !== activePointerId) return;

        const deltaX = event.clientX - swipeStartX;
        activePointerId = null;
        if (Math.abs(deltaX) <= 35) return;

        suppressClick = true;
        suppressClickTimeout = window.setTimeout(function () {
            suppressClick = false;
        }, 0);
        setCenter(getWrappedIndex(centerIndex + (deltaX < 0 ? 1 : -1)));
    });

    window.addEventListener('pointercancel', function () {
        activePointerId = null;
    });

    deck.addEventListener('click', function (event) {
        if (!suppressClick) return;

        event.preventDefault();
        event.stopPropagation();
        suppressClick = false;
        window.clearTimeout(suppressClickTimeout);
    }, true);

    deck.addEventListener('mouseenter', function () {
        isHovered = true;
        window.clearTimeout(autoplayTimeout);
    });

    deck.addEventListener('mouseleave', function () {
        isHovered = false;
        scheduleAutoplay();
    });

    artists.filter(artist => !artist.image).forEach(preloadArtistImage);
    renderDeck();
    scheduleAutoplay();
})();
