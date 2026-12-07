// คลังสำรองกรณีหาเนื้อเพลงในเน็ตไม่เจอ (จำประวัติไม่ให้ซ้ำรอบ)
const fallbackChallenges = [
    {
        lyricEn: "I still see your shadows in my room",
        translationTh: "ฉันยังคงเห็นเงาของเธออยู่ในห้องของฉัน",
        wordBank: ["ฉันยังคง", "เห็นเงาของเธอ", "อยู่ในห้อง", "ของฉัน", "ในคืนนี้", "ตลอดไป"]
    },
    {
        lyricEn: "All girls are the same they are rotting my brain",
        translationTh: "ผู้หญิงทุกคนก็เหมือนกันหมด พวกเธอทำลายสมองฉัน",
        wordBank: ["ผู้หญิงทุกคน", "ก็เหมือนกันหมด", "พวกเธอ", "ทำลายสมองฉัน", "หัวใจ", "ความฝัน"]
    },
    {
        lyricEn: "I said ooh I am blinded by the lights",
        translationTh: "ฉันบอกว่าฉันตาพร่ามัวเพราะแสงไฟเหล่านั้น",
        wordBank: ["ฉันบอกว่า", "ฉันตาพร่ามัว", "เพราะแสงไฟ", "เหล่านั้น", "ความมืด", "ดวงดาว"]
    },
    {
        lyricEn: "I am in love with the shape of you",
        translationTh: "ฉันตกหลุมรักในรูปร่างของเธอ",
        wordBank: ["ฉันตกหลุมรัก", "ในรูปร่าง", "ของเธอ", "รอยยิ้ม", "เสียงเพลง", "เสมอมา"]
    },
    {
        lyricEn: "We found love in a hopeless place",
        translationTh: "เราพบความรักในสถานที่ที่ไร้ความหวัง",
        wordBank: ["เราพบความรัก", "ในสถานที่", "ที่ไร้ความหวัง", "ความสุข", "ท้องฟ้า", "วันวาน"]
    },
    {
        lyricEn: "I tried so hard and got so far",
        translationTh: "ฉันพยายามอย่างหนักและมาได้ไกลมากแล้ว",
        wordBank: ["ฉันพยายาม", "อย่างหนัก", "และมาได้ไกล", "มากแล้ว", "ยอมแพ้", "เริ่มต้น"]
    },
    {
        lyricEn: "Hello from the other side",
        translationTh: "สวัสดีจากอีกฟากฝั่งหนึ่ง",
        wordBank: ["สวัสดี", "จากอีกฟากฝั่ง", "หนึ่ง", "ความทรงจำ", "สายลม", "คิดถึง"]
    },
    {
        lyricEn: "You are my fire the one desire",
        translationTh: "เธอคือไฟปรารถนาหนึ่งเดียวของฉัน",
        wordBank: ["เธอคือ", "ไฟปรารถนา", "หนึ่งเดียว", "ของฉัน", "ความฝัน", "ตลอดกาล"]
    }
];

const distractorWords = ["ความทรงจำ", "ตลอดไป", "ในคืนนี้", "หัวใจ", "ความฝัน", "ท้องฟ้า", "วันพรุ่งนี้", "เสียงเพลง", "ความรัก", "ดวงดาว"];
let usedChallenges = new Set();

// แปลงคำสแลงย่อให้แปลภาษาไทยได้เป็นธรรมชาติขึ้น
function normalizeLyricsForTranslation(text) {
    return text
        .replace(/\bgonna\b/gi, "going to")
        .replace(/\bwanna\b/gi, "want to")
        .replace(/\bgotta\b/gi, "got to")
        .replace(/\b'cause\b/gi, "because")
        .replace(/\bcuz\b/gi, "because")
        .replace(/\bain't\b/gi, "is not")
        .replace(/\by'all\b/gi, "you all");
}

// ตัดคำภาษาไทยให้เป็นกลุ่มวลีสั้นๆ 4-6 ชิ้น
function buildThaiWordBank(thaiText) {
    let segments = [];
    if (typeof Intl !== 'undefined' && Intl.Segmenter) {
        const segmenter = new Intl.Segmenter('th', { granularity: 'word' });
        const rawWords = Array.from(segmenter.segment(thaiText))
            .map(s => s.segment.trim())
            .filter(w => w.length > 0 && !/^[.,!?"'()]+$/.test(w));

        // รวมคำสั้นๆ 1-2 ตัวอักษรเข้ากับคำถัดไปเพื่อไม่ให้ปุ่มเล็กเกินไป
        let buffer = "";
        for (const word of rawWords) {
            buffer += word;
            if (buffer.length >= 4) {
                segments.push(buffer);
                buffer = "";
            }
        }
        if (buffer) {
            if (segments.length > 0) segments[segments.length - 1] += buffer;
            else segments.push(buffer);
        }
    } else {
        segments = thaiText.split(/\s+/).filter(Boolean);
    }

    // ถ้าวลีน้อยเกินไปให้แบ่งครึ่งเพิ่ม
    if (segments.length < 3 && thaiText.length > 6) {
        const mid = Math.floor(thaiText.length / 2);
        segments = [thaiText.slice(0, mid), thaiText.slice(mid)];
    }

    const cleanTranslation = segments.join("");
    // เพิ่มคำหลอก 2 คำที่ไม่ซ้ำกับคำตอบ
    const availableDistractors = distractorWords.filter(d => !cleanTranslation.includes(d));
    const shuffledDistractors = availableDistractors.sort(() => Math.random() - 0.5).slice(0, 2);

    const wordBank = [...segments, ...shuffledDistractors].sort(() => Math.random() - 0.5);
    return { cleanTranslation, wordBank };
}

// ดึงเนื้อเพลงจริงจาก LRCLIB API
async function fetchRealLyricLine(artistName, trackName) {
    const cleanTrack = trackName.replace(/\(feat\..*?\)/gi, "").replace(/\[.*?\]/g, "").trim();
    const url = "https://lrclib.net" + "/api/get?artist_name=" + encodeURIComponent(artistName) + "&track_name=" + encodeURIComponent(cleanTrack);
    
    let res = await fetch(url);
    let data = res.ok ? await res.json() : null;

    // ถ้าหาตรงตัวไม่เจอ ให้ใช้โหมดค้นหา
        // ถ้าหาตรงตัวไม่เจอ ให้ใช้โหมดค้นหา
    if (!data || !data.plainLyrics) {
        const searchUrl = "https://lrclib.net" + "/api/search?q=" + encodeURIComponent(artistName + " " + cleanTrack);
        const searchRes = await fetch(searchUrl);
        if (searchRes.ok) {
            const list = await searchRes.json();
            data = list.find(item => item.plainLyrics);
        }
    }

    if (!data || !data.plainLyrics) return null;

    // คัดเลือกบรรทัดเนื้อเพลงจริงที่ชัดเจน (ยาว 5-9 คำ และเป็นภาษาอังกฤษ)
    const lines = data.plainLyrics
        .split('\n')
        .map(l => l.replace(/\[.*?\]/g, "").trim())
        .filter(l => {
            const wordCount = l.split(/\s+/).length;
            const isEnglish = /^[a-zA-Z0-9\s',.!?-]+$/.test(l);
            const words = l.toLowerCase().split(/\s+/)
                .map(word => word.replace(/[^a-z0-9]/g, ""))
                .filter(Boolean);
            const uniqueWordCount = new Set(words).size;
            const fillerWords = new Set(["yeah", "oh", "la", "na", "woah", "uh", "ooh"]);
            const fillerCounts = words.reduce((counts, word) => {
                if (fillerWords.has(word)) counts[word] = (counts[word] || 0) + 1;
                return counts;
            }, {});
            return wordCount >= 5 && wordCount <= 9 && isEnglish &&
                uniqueWordCount >= 4 && Object.values(fillerCounts).every(count => count <= 2);
        });

    if (lines.length === 0) return null;
    // เลือกท่อนกลางๆ เพลง (มักจะเป็นท่อนฮุกที่ติดหู)
    const targetIndex = Math.min(Math.floor(lines.length * 0.35), lines.length - 1);
    return lines[targetIndex];
}

// แปลประโยคภาษาอังกฤษเป็นไทย
async function translateEnToTh(englishLine) {
    const normalized = normalizeLyricsForTranslation(englishLine);
    const url = "https://translate.googleapis.com" + "/translate_a/single?client=gtx&sl=en&tl=th&dt=t&q=" + encodeURIComponent(normalized);
    const res = await fetch(url);
    if (!res.ok) throw new Error("Translation failed");
    const json = await res.json();
    return json[0].map(item => item[0]).join("").trim();
}

// ฟังก์ชันหลักที่ game.html เรียกใช้
async function getLyricChallenge(artistName, trackName) {
    try {
        const realLine = await fetchRealLyricLine(artistName, trackName);
        if (realLine) {
            const thaiRaw = await translateEnToTh(realLine);
            const { cleanTranslation, wordBank } = buildThaiWordBank(thaiRaw);
            return {
                lyricEn: realLine,
                translationTh: cleanTranslation,
                wordBank: wordBank
            };
        }
    } catch (err) {
        console.warn("ดึงเนื้อเพลงสดไม่สำเร็จ ใช้คลังสำรองแทน:", err);
    }

    // ระบบสำรอง (ไม่ซ้ำประโยคเดิมในรอบเดียว)
    let available = fallbackChallenges.filter(c => !usedChallenges.has(c.lyricEn));
    if (available.length === 0) {
        usedChallenges.clear();
        available = fallbackChallenges;
    }
    const chosen = available[Math.floor(Math.random() * available.length)];
    usedChallenges.add(chosen.lyricEn);
    return {
        ...chosen,
        wordBank: [...chosen.wordBank].sort(() => Math.random() - 0.5)
    };
}
