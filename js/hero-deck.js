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
    let autoplayTimeout;
    let isHovered = false;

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

    function loadArtistImage(image, artist) {
        const sources = [];

        try {
            const cachedImage = localStorage.getItem(`artist_real_photo_v4_${artist.id}`);
            if (cachedImage) sources.push(cachedImage);
        } catch (error) {
            console.error('Unable to read cached artist image:', error);
        }

        if (artist.image && !sources.includes(artist.image)) sources.push(artist.image);

        image.onerror = function () {
            const nextSource = sources.shift();
            if (nextSource) {
                image.src = nextSource;
            } else {
                image.hidden = true;
            }
        };

        const firstSource = sources.shift();
        image.hidden = !firstSource;
        if (firstSource) image.src = firstSource;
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

            if (selectedIndex === getWrappedIndex(centerIndex - 1)) {
                centerIndex = selectedIndex;
            } else if (selectedIndex === getWrappedIndex(centerIndex + 1)) {
                centerIndex = selectedIndex;
            }

            shownArtistIds.add(artists[centerIndex].id);
            renderDeck();
            scheduleAutoplay();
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
                centerIndex = 0;
                shownArtistIds.clear();
            } else {
                centerIndex = nextIndex;
            }

            shownArtistIds.add(artists[centerIndex].id);
            renderDeck();
            scheduleAutoplay();
        }, 3500);
    }

    deck.addEventListener('mouseenter', function () {
        isHovered = true;
        window.clearTimeout(autoplayTimeout);
    });

    deck.addEventListener('mouseleave', function () {
        isHovered = false;
        scheduleAutoplay();
    });

    renderDeck();
    scheduleAutoplay();
})();
