// Curated artist metadata keeps display genres alongside exact filtering IDs.
const mockArtists = [
    { "name": "Drake", "image": "images/Drake.jpg", "id": "drake", "category": "international", "subGenres": ["Hip-Hop", "R&B"] },
    { "name": "Joji", "image": "images/Joji.jpg", "id": "joji", "category": "international", "subGenres": ["R&B"] },
    { "name": "The Weeknd", "image": "images/The Weeknd.jpg", "id": "the-weeknd", "category": "international", "subGenres": ["R&B", "Pop"] },
    { "name": "J. Cole", "image": "images/J. Cole.jpg", "id": "j-cole", "category": "international", "subGenres": ["Hip-Hop"] },
    { "name": "Kendrick Lamar", "image": "images/Kendrick Lamar.jpg", "id": "kendrick-lamar", "category": "international", "subGenres": ["Hip-Hop"] },
    { "name": "Lil Uzi Vert", "image": "images/Lil Uzi Vert.jpg", "id": "lil-uzi-vert", "category": "international", "subGenres": ["Hip-Hop", "Emo Rap"] },
    { "name": "NLE Choppa", "image": "images/NLE Choppa.jpg", "id": "nle-choppa", "category": "international", "subGenres": ["Hip-Hop"] },
    { "name": "Travis Scott", "image": "images/Travis Scott.jpg", "id": "travis-scott", "category": "international", "subGenres": ["Hip-Hop"] },
    { "name": "21 Savage", "image": "images/21 Savage.jpg", "id": "21-savage", "category": "international", "subGenres": ["Hip-Hop"] },
    { "name": "XXXTENTACION", "image": "images/XXXTENTACION.jpg", "id": "xxxtentacion", "category": "international", "subGenres": ["Hip-Hop", "Emo Rap"] },
    { "name": "YNW Melly", "image": "images/YNW Melly.jpg", "id": "ynw-melly", "category": "international", "subGenres": ["Hip-Hop", "Emo Rap"] },
    { "name": "Juice WRLD", "image": "images/Juice WRLD.jpg", "id": "juice-wrld", "category": "international", "subGenres": ["Hip-Hop", "Emo Rap"] },
    { "name": "King Von", "image": "images/King Von.jpg", "id": "king-von", "category": "international", "subGenres": ["Hip-Hop"] },
    { "name": "Bird Thongchai", "image": "images/Bird Thongchai.jpg", "id": "bird-thongchai", "category": "thai-pop", "country": "TH", "subGenres": ["Pop"] },
    { "name": "Palmy", "image": "images/Palmy.jpg", "id": "palmy", "category": "thai-pop", "country": "TH", "subGenres": ["Pop", "Indie"] },
    { "name": "Nont Tanont", "id": "nont-tanont", "category": "thai-pop", "country": "TH", "subGenres": ["Pop", "R&B"], "aliases": ["นนท์ ธนนท์", "นนท์"] },
    { "name": "Ink Waruntorn", "id": "ink-waruntorn", "category": "thai-pop", "country": "TH", "subGenres": ["Pop", "R&B"], "aliases": ["อิ้งค์ วรันธร", "อิ้งค์"] },
    { "name": "Violette Wautier", "id": "violette-wautier", "category": "thai-pop", "country": "TH", "subGenres": ["Pop", "R&B", "Indie"] },
    { "name": "Jeff Satur", "id": "jeff-satur", "category": "thai-pop", "country": "TH", "subGenres": ["Pop", "R&B"], "aliases": ["เจฟ ซาเตอร์"] },
    { "name": "Bowkylion", "id": "bowkylion", "category": "thai-pop", "country": "TH", "subGenres": ["Pop", "R&B"] },
    { "name": "The TOYS", "id": "the-toys", "category": "thai-pop", "country": "TH", "subGenres": ["Pop", "R&B", "Indie"] },
    { "name": "Atom Chanakan", "id": "atom-chanakan", "category": "thai-pop", "country": "TH", "subGenres": ["Pop", "R&B"] },
    { "name": "D Gerrard", "id": "d-gerrard", "category": "thai-pop", "country": "TH", "subGenres": ["Hip-Hop", "R&B"] },
    { "name": "MEYOU", "id": "meyou", "category": "thai-pop", "country": "TH", "subGenres": ["Pop", "R&B"] },
    { "name": "4EVE", "id": "4eve", "category": "thai-pop", "country": "TH", "subGenres": ["Pop"], "aliases": ["โฟร์อีฟ"] },
    { "name": "PROXIE", "id": "proxie", "category": "thai-pop", "country": "TH", "subGenres": ["Pop"], "aliases": ["พร็อกซี่"] },
    { "name": "Tilly Birds", "id": "tilly-birds", "category": "thai-pop", "country": "TH", "subGenres": ["Pop", "Rock", "Indie"], "aliases": ["TillyBirds", "ทิลลี่เบิร์ดส์"] },
    { "name": "Three Man Down", "id": "three-man-down", "category": "thai-pop", "country": "TH", "subGenres": ["Pop", "Rock"], "aliases": ["ThreeManDown", "ทรี แมน ดาวน์"] },
    { "name": "Getsunova", "id": "getsunova", "category": "thai-pop", "country": "TH", "subGenres": ["Rock"] },
    { "name": "Big Ass", "id": "big-ass", "category": "thai-pop", "country": "TH", "subGenres": ["Rock"] },
    { "name": "Silly Fools", "id": "silly-fools", "category": "thai-pop", "country": "TH", "subGenres": ["Rock"] },
    { "name": "Clash", "id": "clash", "category": "thai-pop", "country": "TH", "subGenres": ["Rock"] },
    { "name": "Potato", "id": "potato", "category": "thai-pop", "country": "TH", "subGenres": ["Rock"] },
    { "name": "Slot Machine", "id": "slot-machine", "category": "thai-pop", "country": "TH", "subGenres": ["Rock", "Indie"] },
    { "name": "Labanoon", "id": "labanoon", "category": "thai-pop", "country": "TH", "subGenres": ["Rock"] },
    { "name": "Modern Dog", "id": "modern-dog", "category": "thai-pop", "country": "TH", "subGenres": ["Rock", "Indie"] },
    { "name": "Carabao", "id": "carabao", "category": "thai-pop", "country": "TH", "subGenres": ["Rock"] },
    { "name": "Paradox", "id": "paradox", "category": "thai-pop", "country": "TH", "subGenres": ["Rock"] },
    { "name": "Retrospect", "id": "retrospect", "category": "thai-pop", "country": "TH", "subGenres": ["Rock"] },
    { "name": "Lomosonic", "id": "lomosonic", "category": "thai-pop", "country": "TH", "subGenres": ["Rock", "Indie"] },
    { "name": "F.HERO", "id": "f-hero", "category": "thai-pop", "country": "TH", "subGenres": ["Hip-Hop"] },
    { "name": "Twopee Southside", "id": "twopee-southside", "category": "thai-pop", "country": "TH", "subGenres": ["Hip-Hop"] },
    { "name": "UrboyTJ", "id": "urboytj", "category": "thai-pop", "country": "TH", "subGenres": ["Hip-Hop", "R&B"] },
    { "name": "YOUNGOHM", "id": "youngohm", "category": "thai-pop", "country": "TH", "subGenres": ["Hip-Hop"] },
    { "name": "MILLI", "id": "milli", "category": "thai-pop", "country": "TH", "subGenres": ["Hip-Hop"], "aliases": ["มิลลิ"] },
    { "name": "YOUNGJ", "id": "youngj", "category": "thai-pop", "country": "TH", "subGenres": ["Hip-Hop"], "aliases": ["ยังเจ", "young j"] },
    { "name": "BUS", "id": "bus", "category": "thai-pop", "country": "TH", "subGenres": ["Pop"], "aliases": ["บัส"] },
    { "name": "PiXXiE", "id": "pixxie", "category": "thai-pop", "country": "TH", "subGenres": ["Pop"], "aliases": ["พิกซี่"] },
    { "name": "BILLKIN", "id": "billkin", "category": "thai-pop", "country": "TH", "subGenres": ["Pop", "R&B"], "aliases": ["บิวกิ้น"] },
    { "name": "PP KRIT", "id": "pp-krit", "category": "thai-pop", "country": "TH", "subGenres": ["Pop", "R&B"], "aliases": ["พีพี กฤษฏ์", "พีพี"] },
    { "name": "Safeplanet", "id": "safeplanet", "category": "thai-pop", "country": "TH", "subGenres": ["Indie"] },
    { "name": "Whal & Dolph", "id": "whal-and-dolph", "category": "thai-pop", "country": "TH", "subGenres": ["Indie"] },
    { "name": "Dept", "id": "dept", "category": "thai-pop", "country": "TH", "subGenres": ["Indie"] },
    { "name": "Phum Viphurit", "id": "phum-viphurit", "category": "thai-pop", "country": "TH", "subGenres": ["Indie", "R&B"] },
    { "name": "LANDOKMAI", "id": "landokmai", "category": "thai-pop", "country": "TH", "subGenres": ["Indie"] },
    { "name": "YONLAPA", "id": "yonlapa", "category": "thai-pop", "country": "TH", "subGenres": ["Indie"] },
    { "name": "Anatomy Rabbit", "id": "anatomy-rabbit", "category": "thai-pop", "country": "TH", "subGenres": ["Indie"] },
    { "name": "Ed Sheeran", "image": "images/Ed Sheeran.jpg", "id": "ed-sheeran", "category": "international", "subGenres": ["Pop"] },
    { "name": "Taylor Swift", "image": "images/Taylor Swift.jpg", "id": "taylor-swift", "category": "international", "subGenres": ["Pop"] },
    { "name": "Linkin Park", "image": "images/Linkin Park.jpg", "id": "linkin-park", "category": "international", "subGenres": ["Rock", "Metal"] },
    { "name": "Bodyslam", "image": "images/Bodyslam.jpg", "id": "bodyslam", "category": "thai-pop", "country": "TH", "subGenres": ["Rock"] },
    { "name": "Billie Eilish", "image": "images/Billie Eilish.jpg", "id": "billie-eilish", "category": "international", "subGenres": ["Pop"] },
    { "name": "LISA", "image": "images/LISA.jpg", "id": "lisa", "category": "thai-pop", "country": "TH", "subGenres": ["Pop", "Hip-Hop", "R&B"] },
    { "name": "SZA", "id": "sza", "category": "international", "subGenres": ["R&B", "Pop"] },
    { "name": "Frank Ocean", "id": "frank-ocean", "category": "international", "subGenres": ["R&B"] },
    { "name": "Chris Brown", "id": "chris-brown", "category": "international", "subGenres": ["R&B", "Pop"] },
    { "name": "Ariana Grande", "id": "ariana-grande", "category": "international", "subGenres": ["Pop", "R&B"] },
    { "name": "Queen", "id": "queen", "category": "international", "subGenres": ["Rock"] },
    { "name": "Foo Fighters", "id": "foo-fighters", "category": "international", "subGenres": ["Rock"] },
    { "name": "Green Day", "id": "green-day", "category": "international", "subGenres": ["Rock"] },
    { "name": "Nirvana", "id": "nirvana", "category": "international", "subGenres": ["Rock", "Grunge"] },
    { "name": "Pearl Jam", "id": "pearl-jam", "category": "international", "subGenres": ["Rock", "Grunge"] },
    { "name": "Soundgarden", "id": "soundgarden", "category": "international", "subGenres": ["Rock", "Grunge"] },
    { "name": "Alice in Chains", "id": "alice-in-chains", "category": "international", "subGenres": ["Rock", "Grunge"] },
    { "name": "Metallica", "id": "metallica", "category": "international", "subGenres": ["Metal", "Rock"] },
    { "name": "Slipknot", "id": "slipknot", "category": "international", "subGenres": ["Metal"] },
    { "name": "Iron Maiden", "id": "iron-maiden", "category": "international", "subGenres": ["Metal"] },
    { "name": "System of a Down", "id": "system-of-a-down", "category": "international", "subGenres": ["Metal", "Rock"] },
    { "name": "Eminem", "id": "eminem", "category": "international", "subGenres": ["Hip-Hop"] },
    { "name": "Kanye West", "id": "kanye-west", "category": "international", "subGenres": ["Hip-Hop"] },
    { "name": "Lil Wayne", "id": "lil-wayne", "category": "international", "subGenres": ["Hip-Hop"] },
    { "name": "JID", "id": "jid", "category": "international", "subGenres": ["Hip-Hop"] },
    { "name": "Lil Peep", "id": "lil-peep", "category": "international", "subGenres": ["Emo Rap"] },
    { "name": "Trippie Redd", "id": "trippie-redd", "category": "international", "subGenres": ["Emo Rap"] },
    { "name": "Lil Tracy", "id": "lil-tracy", "category": "international", "subGenres": ["Emo Rap"] },
    { "name": "iann dior", "id": "iann-dior", "category": "international", "subGenres": ["Emo Rap"] },
    { "name": "nothing,nowhere.", "id": "nothing-nowhere", "category": "international", "subGenres": ["Emo Rap"] },
    { "name": "Wicca Phase Springs Eternal", "id": "wicca-phase-springs-eternal", "category": "international", "subGenres": ["Emo Rap"] },
    { "name": "Brennan Savage", "id": "brennan-savage", "category": "international", "subGenres": ["Emo Rap"] },
    { "name": "POORSTACY", "id": "poorstacy", "category": "international", "subGenres": ["Emo Rap"] },
    { "name": "convolk", "id": "convolk", "category": "international", "subGenres": ["Emo Rap"] },
    { "name": "Guardin", "id": "guardin", "category": "international", "subGenres": ["Emo Rap"] },
    { "name": "Scarlxrd", "id": "scarlxrd", "category": "international", "subGenres": ["Emo Rap"] },
    { "name": "Dua Lipa", "id": "dua-lipa", "category": "international", "subGenres": ["Pop"] },
    { "name": "Rihanna", "id": "rihanna", "category": "international", "subGenres": ["Pop"] },
    { "name": "Bruno Mars", "id": "bruno-mars", "category": "international", "subGenres": ["Pop"] },
    { "name": "Olivia Rodrigo", "id": "olivia-rodrigo", "category": "international", "subGenres": ["Pop"] },
    { "name": "Lady Gaga", "id": "lady-gaga", "category": "international", "subGenres": ["Pop"] },
    { "name": "Harry Styles", "id": "harry-styles", "category": "international", "subGenres": ["Pop"] },
    { "name": "Sabrina Carpenter", "id": "sabrina-carpenter", "category": "international", "subGenres": ["Pop"] },
    { "name": "Katy Perry", "id": "katy-perry", "category": "international", "subGenres": ["Pop"] },
    { "name": "Usher", "id": "usher", "category": "international", "subGenres": ["R&B"] },
    { "name": "Daniel Caesar", "id": "daniel-caesar", "category": "international", "subGenres": ["R&B"] },
    { "name": "Giveon", "id": "giveon", "category": "international", "subGenres": ["R&B"] },
    { "name": "Brent Faiyaz", "id": "brent-faiyaz", "category": "international", "subGenres": ["R&B"] },
    { "name": "H.E.R.", "id": "her", "category": "international", "subGenres": ["R&B"] },
    { "name": "Summer Walker", "id": "summer-walker", "category": "international", "subGenres": ["R&B"] },
    { "name": "Miguel", "id": "miguel", "category": "international", "subGenres": ["R&B"] },
    { "name": "6LACK", "id": "6lack", "category": "international", "subGenres": ["R&B"] },
    { "name": "Red Hot Chili Peppers", "id": "red-hot-chili-peppers", "category": "international", "subGenres": ["Rock"] },
    { "name": "Radiohead", "id": "radiohead", "category": "international", "subGenres": ["Rock"] },
    { "name": "The Rolling Stones", "id": "the-rolling-stones", "category": "international", "subGenres": ["Rock"] },
    { "name": "Bon Jovi", "id": "bon-jovi", "category": "international", "subGenres": ["Rock"] },
    { "name": "The Smashing Pumpkins", "id": "smashing-pumpkins", "category": "international", "subGenres": ["Rock", "Grunge"] },
    { "name": "Stone Temple Pilots", "id": "stone-temple-pilots", "category": "international", "subGenres": ["Grunge"] },
    { "name": "Mudhoney", "id": "mudhoney", "category": "international", "subGenres": ["Grunge"] },
    { "name": "Screaming Trees", "id": "screaming-trees", "category": "international", "subGenres": ["Grunge"] },
    { "name": "Temple of the Dog", "id": "temple-of-the-dog", "category": "international", "subGenres": ["Grunge"] },
    { "name": "Hole", "id": "hole", "category": "international", "subGenres": ["Grunge"] },
    { "name": "L7", "id": "l7", "category": "international", "subGenres": ["Grunge"] },
    { "name": "Melvins", "id": "melvins", "category": "international", "subGenres": ["Grunge"] },
    { "name": "Mother Love Bone", "id": "mother-love-bone", "category": "international", "subGenres": ["Grunge"] },
    { "name": "Black Sabbath", "id": "black-sabbath", "category": "international", "subGenres": ["Metal"] },
    { "name": "Slayer", "id": "slayer", "category": "international", "subGenres": ["Metal"] },
    { "name": "Megadeth", "id": "megadeth", "category": "international", "subGenres": ["Metal"] },
    { "name": "Judas Priest", "id": "judas-priest", "category": "international", "subGenres": ["Metal"] },
    { "name": "Pantera", "id": "pantera", "category": "international", "subGenres": ["Metal"] },
    { "name": "Korn", "id": "korn", "category": "international", "subGenres": ["Metal"] },
    { "name": "Rammstein", "id": "rammstein", "category": "international", "subGenres": ["Metal"] },
    { "name": "Tool", "id": "tool", "category": "international", "subGenres": ["Metal"] },
    { "name": "Thaitanium", "id": "thaitanium", "category": "thai-pop", "country": "TH", "subGenres": ["Hip-Hop"] },
    { "name": "Daboyway", "id": "daboyway", "category": "thai-pop", "country": "TH", "subGenres": ["Hip-Hop"] },
    { "name": "Younggu", "id": "younggu", "category": "thai-pop", "country": "TH", "subGenres": ["Hip-Hop"] },
    { "name": "OG-ANIC", "id": "og-anic", "category": "thai-pop", "country": "TH", "subGenres": ["Hip-Hop"] },
    { "name": "1MILL", "id": "1mill", "category": "thai-pop", "country": "TH", "subGenres": ["Hip-Hop"] },
    { "name": "AUTTA", "id": "autta", "category": "thai-pop", "country": "TH", "subGenres": ["Hip-Hop"] },
    { "name": "P-Hot", "id": "p-hot", "category": "thai-pop", "country": "TH", "subGenres": ["Hip-Hop"] },
    { "name": "Maiyarap", "id": "maiyarap", "category": "thai-pop", "country": "TH", "subGenres": ["Hip-Hop"] },
    { "name": "Zom Marie", "id": "zom-marie", "category": "thai-pop", "country": "TH", "subGenres": ["R&B"] },
    { "name": "Earth Patravee", "id": "earth-patravee", "category": "thai-pop", "country": "TH", "subGenres": ["R&B"] },
    { "name": "Gavin:D", "id": "gavin-d", "category": "thai-pop", "country": "TH", "subGenres": ["R&B"] },
    { "name": "d4vd", "id": "d4vd", "category": "international", "subGenres": ["Pop", "R&B"], "aliases": ["david", "here with me"] }
];

const SUB_GENRE_IDS_BY_CATEGORY = {
    international: {
        'Hip-Hop': 'hip-hop',
        'Emo Rap': 'emo-rap',
        'Pop': 'pop',
        'R&B': 'r-b',
        'Rock': 'rock',
        'Metal': 'metal',
        'Grunge': 'grunge'
    },
    'thai-pop': {
        'Pop': 'thai-pop',
        'Rock': 'thai-rock',
        'Hip-Hop': 'thai-hip-hop',
        'R&B': 'thai-r-b',
        'Indie': 'thai-indie'
    }
};

mockArtists.forEach(artist => {
    artist.image = typeof artist.image === 'string' ? artist.image : '';
    const genreIds = SUB_GENRE_IDS_BY_CATEGORY[artist.category];
    if (!genreIds) throw new Error(`Unknown artist category: ${artist.category}`);

    artist.subGenreIds = (artist.subGenres || []).map(subGenre => {
        const id = genreIds[subGenre];
        if (!id) throw new Error(`Unknown sub-genre "${subGenre}" for ${artist.name}`);
        return id;
    });
});

function normalizeArtistSearchText(value) {
    return String(value)
        .replace(/\([^)]*\)/g, ' ')
        .normalize('NFKC')
        .toLocaleLowerCase()
        .replace(/[4310$]/g, character => ({
            '4': 'a',
            '3': 'e',
            '1': 'i',
            '0': 'o',
            '$': 's'
        })[character])
        .replace(/[^\p{L}\p{N}]/gu, '');
}

function isArtistSearchMatch(query, values) {
    const normalizedQuery = normalizeArtistSearchText(query);
    if (!normalizedQuery) return false;
    const maxDistance = normalizedQuery.length >= 7 ? 2 : 1;

    return values.some(value => {
        const normalizedValue = normalizeArtistSearchText(value);
        if (!normalizedValue) return false;
        if (normalizedValue.includes(normalizedQuery)) return true;
        if (normalizedQuery.length < 4) return false;

        const minimumWindowLength = Math.max(1, normalizedQuery.length - maxDistance);
        const maximumWindowLength = normalizedQuery.length + maxDistance;
        for (let start = 0; start < normalizedValue.length; start += 1) {
            for (
                let windowLength = minimumWindowLength;
                windowLength <= maximumWindowLength && start + windowLength <= normalizedValue.length;
                windowLength += 1
            ) {
                let previousRow = Array.from(
                    { length: windowLength + 1 },
                    (_, index) => index
                );
                const candidate = normalizedValue.slice(start, start + windowLength);
                for (let queryIndex = 1; queryIndex <= normalizedQuery.length; queryIndex += 1) {
                    const currentRow = [queryIndex];
                    for (let valueIndex = 1; valueIndex <= candidate.length; valueIndex += 1) {
                        const cost = normalizedQuery[queryIndex - 1] === candidate[valueIndex - 1] ? 0 : 1;
                        currentRow.push(Math.min(
                            currentRow[valueIndex - 1] + 1,
                            previousRow[valueIndex] + 1,
                            previousRow[valueIndex - 1] + cost
                        ));
                    }
                    previousRow = currentRow;
                }
                if (previousRow[windowLength] <= maxDistance) return true;
            }
        }
        return false;
    });
}
