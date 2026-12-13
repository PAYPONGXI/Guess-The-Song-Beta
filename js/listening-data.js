const LISTENING_QUESTIONS = [
    {
        songTitle: "Shape of You",
        artist: "Ed Sheeran",
        correctLyric: "I'm in love with the shape of you",
        distractorLyric: "I'm in love with the shade of you",
        thaiMeaning: "ฉันหลงรักรูปร่างของเธอ"
    },
    {
        songTitle: "Blinding Lights",
        artist: "The Weeknd",
        correctLyric: "I said, ooh, I'm blinded by the lights",
        distractorLyric: "I said, ooh, I'm blinded by the nights",
        thaiMeaning: "ฉันบอกว่าแสงไฟทำให้ฉันมองไม่เห็น"
    },
    {
        songTitle: "Someone Like You",
        artist: "Adele",
        correctLyric: "Never mind, I'll find someone like you",
        distractorLyric: "Never mind, I'll find someone light you",
        thaiMeaning: "ไม่เป็นไร ฉันจะหาใครสักคนเหมือนเธอ"
    },
    {
        songTitle: "Let It Be",
        artist: "The Beatles",
        correctLyric: "Let it be, let it be",
        distractorLyric: "Let me be, let me be",
        thaiMeaning: "ปล่อยมันไป ปล่อยมันไป"
    },
    {
        songTitle: "Don't Stop Believin'",
        artist: "Journey",
        correctLyric: "Don't stop believin', hold on",
        distractorLyric: "Don't stop believing, hold long",
        thaiMeaning: "อย่ายอมแพ้ จงยึดมั่นไว้"
    },
    {
        songTitle: "Rolling in the Deep",
        artist: "Adele",
        correctLyric: "We could have had it all",
        distractorLyric: "We could have sad it all",
        thaiMeaning: "เราอาจจะมีทุกสิ่งมาแล้ว"
    },
    {
        songTitle: "We Are the Champions",
        artist: "Queen",
        correctLyric: "We are the champions, my friends",
        distractorLyric: "We are the champions, mine ends",
        thaiMeaning: "พวกเราคือผู้ชนะ เพื่อนของฉัน"
    },
    {
        songTitle: "Take Me to Church",
        artist: "Hozier",
        correctLyric: "Take me to church",
        distractorLyric: "Take me through search",
        thaiMeaning: "พาฉันไปที่โบสถ์"
    },
    {
        songTitle: "Hey Jude",
        artist: "The Beatles",
        correctLyric: "Hey Jude, don't make it bad",
        distractorLyric: "Hey Jude, don't make it mad",
        thaiMeaning: "เฮ้ จู๊ด อย่าทำให้มันแย่ลง"
    },
    {
        songTitle: "Hello",
        artist: "Adele",
        correctLyric: "Hello from the other side",
        distractorLyric: "Hollow from the other side",
        thaiMeaning: "สวัสดีจากอีกฟากฝั่ง"
    },
    {
        songTitle: "Counting Stars",
        artist: "OneRepublic",
        correctLyric: "I've been losing sleep",
        distractorLyric: "I've been losing sheep",
        thaiMeaning: "ช่วงหลังมานี้ฉันนอนไม่หลับ"
    },
    {
        songTitle: "Perfect",
        artist: "Ed Sheeran",
        correctLyric: "Baby, I'm dancing in the dark",
        distractorLyric: "Baby, I'm dancing in the bark",
        thaiMeaning: "ที่รัก ฉันกำลังเต้นรำในความมืด"
    },
    {
        songTitle: "Thinking Out Loud",
        artist: "Ed Sheeran",
        correctLyric: "I'm thinking out loud",
        distractorLyric: "I'm thinking while aloud",
        thaiMeaning: "ฉันกำลังคิดออกมาดังๆ"
    },
    {
        songTitle: "Yellow",
        artist: "Coldplay",
        correctLyric: "Look at the stars, look how they shine",
        distractorLyric: "Look at the stars, look how they sign",
        thaiMeaning: "จงมองดวงดาว ดูสิว่าพวกมันส่องแสง"
    },
    {
        songTitle: "Roar",
        artist: "Katy Perry",
        correctLyric: "I got the eye of the tiger",
        distractorLyric: "I got the eye of the tighter",
        thaiMeaning: "ฉันมีดวงตาและจิตใจแข็งแกร่งเหมือนเสือ"
    },
    {
        songTitle: "Bohemian Rhapsody",
        artist: "Queen",
        correctLyric: "Mama, just killed a man",
        distractorLyric: "Mama, just held a man",
        thaiMeaning: "แม่ ฉันเพิ่งได้ฆ่าชายคนหนึ่ง"
    },
    {
        songTitle: "Stairway to Heaven",
        artist: "Led Zeppelin",
        correctLyric: "She's buying a stairway to heaven",
        distractorLyric: "She's finding a stairway to heaven",
        thaiMeaning: "เธอกำลังซื้อบันไดสู่สวรรค์"
    },
    {
        songTitle: "Hotel California",
        artist: "Eagles",
        correctLyric: "You can check out any time you like",
        distractorLyric: "You can set out any time you like",
        thaiMeaning: "เธอจะเช็คเอาต์ได้ทุกเวลาที่เธอปรารถนา"
    },
    {
        songTitle: "Living on a Prayer",
        artist: "Bon Jovi",
        correctLyric: "Whoa, we're halfway there",
        distractorLyric: "Whoa, we're slowly there",
        thaiMeaning: "โอ้ เราอยู่ครึ่งทางแล้ว"
    },
    {
        songTitle: "Sweet Caroline",
        artist: "Neil Diamond",
        correctLyric: "Good times never seemed so good",
        distractorLyric: "Good times never seemed so soft",
        thaiMeaning: "ช่วงเวลาที่ดีไม่เคยงดงามขนาดนี้"
    },
    {
        songTitle: "Wonderwall",
        artist: "Oasis",
        correctLyric: "And all the roads we have to walk are winding",
        distractorLyric: "And all the roads we have to walk are rising",
        thaiMeaning: "ทุกถนนที่เราต้องเดินดูจะคดเคี้ยวไป"
    },
    {
        songTitle: "Smells Like Teen Spirit",
        artist: "Nirvana",
        correctLyric: "Hello, hello, hello, how low",
        distractorLyric: "Hello, hello, hello, just slow",
        thaiMeaning: "สวัสดี สวัสดี สวัสดี ตกต่ำเพียงใด"
    },
    {
        songTitle: "Imagine",
        artist: "John Lennon",
        correctLyric: "Imagine all the people living life in peace",
        distractorLyric: "Imagine all the people giving life in peace",
        thaiMeaning: "จินตนาการถึงคนทุกคนที่ใช้ชีวิตอย่างสงบ"
    },
    {
        songTitle: "Jolene",
        artist: "Dolly Parton",
        correctLyric: "Jolene, Jolene, Jolene, Jolene",
        distractorLyric: "Julene, Julene, Julene, Julene",
        thaiMeaning: "โจลีนนะ โจลีนนะ โจลีนนะ โจลีนนะ"
    },
    {
        songTitle: "I Will Always Love You",
        artist: "Whitney Houston",
        correctLyric: "I will always love you",
        distractorLyric: "I will always hug you",
        thaiMeaning: "ฉันจะรักเธอตลอดไป"
    },
    {
        songTitle: "I Want to Hold Your Hand",
        artist: "The Beatles",
        correctLyric: "I want to hold your hand",
        distractorLyric: "I want to fold your hand",
        thaiMeaning: "ฉันอยากจับมือเธอ"
    },
    {
        songTitle: "Yesterday",
        artist: "The Beatles",
        correctLyric: "Yesterday, all my troubles seemed so far away",
        distractorLyric: "Yesterday, all my troubles seemed so dark and gray",
        thaiMeaning: "เมื่อวานปัญหาทั้งหมดดูเหมือนอยู่ไกลมาก"
    },
    {
        songTitle: "Billie Jean",
        artist: "Michael Jackson",
        correctLyric: "Billie Jean is not my lover",
        distractorLyric: "Billie Jean is not my brother",
        thaiMeaning: "บิลลีจีนไม่ใช่คนรักของฉัน"
    },
    {
        songTitle: "Thriller",
        artist: "Michael Jackson",
        correctLyric: "'Cause this is thriller, thriller night",
        distractorLyric: "'Cause this is killer, killer night",
        thaiMeaning: "เพราะคืนนี้คือคืนสยองขวัญ"
    },
    {
        songTitle: "Beat It",
        artist: "Michael Jackson",
        correctLyric: "Just beat it, beat it",
        distractorLyric: "Just meet it, meet it",
        thaiMeaning: "แค่ถอยออกไป ถอยออกไป"
    },
    {
        songTitle: "Take On Me",
        artist: "a-ha",
        correctLyric: "Take on me, take me on",
        distractorLyric: "Make on me, make me on",
        thaiMeaning: "ให้ฉันรักเธอ รับฉันไว้เถอะ"
    },
    {
        songTitle: "Every Breath You Take",
        artist: "The Police",
        correctLyric: "Every breath you take",
        distractorLyric: "Every breadth you take",
        thaiMeaning: "ทุกลมหายใจที่เธอสูด"
    },
    {
        songTitle: "Zombie",
        artist: "The Cranberries",
        correctLyric: "Another head hangs lowly",
        distractorLyric: "Another head goes slowly",
        thaiMeaning: "อีกหนึ่งหัวค่อยๆ ก้มลง"
    },
    {
        songTitle: "Creep",
        artist: "Radiohead",
        correctLyric: "I'm a creep, I'm a weirdo",
        distractorLyric: "I'm a creep, I'm a weirdly",
        thaiMeaning: "ฉันเป็นคนแปลก ฉันเป็นคนประหลาด"
    },
    {
        songTitle: "Nothing Else Matters",
        artist: "Metallica",
        correctLyric: "So close, no matter how far",
        distractorLyric: "So close, no matter how hard",
        thaiMeaning: "ใกล้ชิดมาก ไม่ว่าระยะห่างจะไกลแค่ไหน"
    },
    {
        songTitle: "Enter Sandman",
        artist: "Metallica",
        correctLyric: "Take my hand, we're off to Never Never Land",
        distractorLyric: "Take my hand, we're off to Velvet Mother Land",
        thaiMeaning: "จับมือฉันไว้ เรากำลังออกไปสู่อาณาจักร Never Never Land"
    },
    {
        songTitle: "Lose Yourself",
        artist: "Eminem",
        correctLyric: "His palms are sweaty, knees weak, arms are heavy",
        distractorLyric: "His palms are sweaty, knees weak, arms are ready",
        thaiMeaning: "ฝ่ามือของเขาเหงื่อออก เข่าทรุด และแขนเหนื่อยอ่อน"
    },
    {
        songTitle: "Numb",
        artist: "Linkin Park",
        correctLyric: "I've become so numb",
        distractorLyric: "I've become so dumb",
        thaiMeaning: "ฉันสูญเสียความรู้สึกไปมาก"
    },
    {
        songTitle: "In the End",
        artist: "Linkin Park",
        correctLyric: "It starts with one thing",
        distractorLyric: "It starts with one sing",
        thaiMeaning: "มันเริ่มต้นจากสิ่งหนึ่ง"
    },
    {
        songTitle: "Boulevard of Broken Dreams",
        artist: "Green Day",
        correctLyric: "My shadow's the only one that walks beside me",
        distractorLyric: "My shadow's the only one that talks beside me",
        thaiMeaning: "เงาของฉันเป็นเพียงสิ่งเดียวที่เดินเคียงข้าง"
    },
    {
        songTitle: "Free Fallin'",
        artist: "Tom Petty",
        correctLyric: "I'm a bad boy because I don't even miss her",
        distractorLyric: "I'm a bad boy because I don't even kiss her",
        thaiMeaning: "ฉันเป็นเด็กเกเรเพราะฉันไม่ได้คิดถึงเธอแม้แต่น้อย"
    },
    {
        songTitle: "Africa",
        artist: "Toto",
        correctLyric: "I bless the rains down in Africa",
        distractorLyric: "I dress the rains down in Africa",
        thaiMeaning: "ฉันให้พรแก่สายฝนที่ลงมาที่แอฟริกา"
    },
    {
        songTitle: "Mr. Brightside",
        artist: "The Killers",
        correctLyric: "I'm coming out of my cage",
        distractorLyric: "I'm coming out of my page",
        thaiMeaning: "ฉันกำลังออกจากกรงของตัวเอง"
    },
    {
        songTitle: "Viva la Vida",
        artist: "Coldplay",
        correctLyric: "I hear Jerusalem bells are ringing",
        distractorLyric: "I hear Jerusalem bells are singing",
        thaiMeaning: "ฉันได้ยินระฆังเยรูซาเล็มดังขึ้น"
    },
    {
        songTitle: "Clocks",
        artist: "Coldplay",
        correctLyric: "The lights go out and I can't be saved",
        distractorLyric: "The lights go out and I can't be shaved",
        thaiMeaning: "ไฟดับลงและฉันไม่มีทางปลอดภัย"
    },
    {
        songTitle: "Fix You",
        artist: "Coldplay",
        correctLyric: "Lights will guide you home",
        distractorLyric: "Rights will guide you home",
        thaiMeaning: "แสงไฟจะนำทางคุณกลับบ้าน"
    },
    {
        songTitle: "Wake Me Up",
        artist: "Avicii",
        correctLyric: "I tried carrying the weight of the world",
        distractorLyric: "I tried carrying the wait of the world",
        thaiMeaning: "ฉันพยายามแบกน้ำหนักของโลกไว้"
    },
    {
        songTitle: "Call Me Maybe",
        artist: "Carly Rae Jepsen",
        correctLyric: "Hey, I just met you, and this is crazy",
        distractorLyric: "Hey, I just met you, and this is lazy",
        thaiMeaning: "เฮ้ ฉันเพิ่งเจอเธอ และนี่มันบ้าไปหน่อย"
    },
    {
        songTitle: "Umbrella",
        artist: "Rihanna",
        correctLyric: "You can stand under my umbrella",
        distractorLyric: "You can stand over my umbrella",
        thaiMeaning: "เธออยู่ใต้ร่มของฉันได้"
    },
    {
        songTitle: "Poker Face",
        artist: "Lady Gaga",
        correctLyric: "Can't read my, can't read my, no, he can't read my poker face",
        distractorLyric: "Can't read my, can't read my, no, she can't read my poker face",
        thaiMeaning: "อ่านสีหน้าผู้เล่นโพกเกอร์ของฉันไม่ได้"
    },
    {
        songTitle: "Royals",
        artist: "Lorde",
        correctLyric: "And we'll never be royals",
        distractorLyric: "And we'll never be loyal",
        thaiMeaning: "เราไม่มีวันเป็นชนชั้นสูง"
    },
    {
        songTitle: "Chandelier",
        artist: "Sia",
        correctLyric: "I'm gonna swing from the chandelier",
        distractorLyric: "I'm gonna sing from the chandelier",
        thaiMeaning: "ฉันจะโหนแกว่งไปตามโคมระย้า"
    },
    {
        songTitle: "Happy",
        artist: "Pharrell Williams",
        correctLyric: "Because I'm happy",
        distractorLyric: "Because I'm snappy",
        thaiMeaning: "เพราะฉันมีความสุข"
    },
    {
        songTitle: "Someone You Loved",
        artist: "Lewis Capaldi",
        correctLyric: "Now the day bleeds into nightfall",
        distractorLyric: "Now the day needs into nightfall",
        thaiMeaning: "ตอนนี้กลางวันจางลงกลืนกลายเป็นค่ำคืน"
    },
    {
        songTitle: "bad guy",
        artist: "Billie Eilish",
        correctLyric: "I'm that bad type",
        distractorLyric: "I'm that mad type",
        thaiMeaning: "ฉันเป็นพวกเลวแบบนั้น"
    },
    {
        songTitle: "Levitating",
        artist: "Dua Lipa",
        correctLyric: "You want me, I want you, baby",
        distractorLyric: "You want me, I want you, lady",
        thaiMeaning: "เธอต้องการฉัน ฉันต้องการเธอ ที่รัก"
    },
    {
        songTitle: "Flowers",
        artist: "Miley Cyrus",
        correctLyric: "I can buy myself flowers",
        distractorLyric: "I can fry myself flowers",
        thaiMeaning: "ฉันซื้อดอกไม้ให้ตัวเองได้"
    },
    {
        songTitle: "Anti-Hero",
        artist: "Taylor Swift",
        correctLyric: "It's me, hi, I'm the problem",
        distractorLyric: "It's me, hi, I'm the promise",
        thaiMeaning: "ใช่ฉันเอง สวัสดี ฉันคือปัญหา"
    },
    {
        songTitle: "September",
        artist: "Earth, Wind & Fire",
        correctLyric: "Do you remember the twenty-first night of September",
        distractorLyric: "Do you remember the twenty-first night in September",
        thaiMeaning: "เธอจำคืนวันที่ยี่สิบเอ็ดของเดือนกันยายนได้ไหม"
    },
    {
        songTitle: "Dancing in the Dark",
        artist: "Bruce Springsteen",
        correctLyric: "I get up in the evening",
        distractorLyric: "I get up in the weekend",
        thaiMeaning: "ฉันลุกขึ้นในยามเย็น"
    },
    {
        songTitle: "Tennessee Whiskey",
        artist: "Chris Stapleton",
        correctLyric: "You're as smooth as Tennessee whiskey",
        distractorLyric: "You're as smooth as Tennessee whiskey sour",
        thaiMeaning: "เธอเนียนนุ่มดั่งวิสกี้เทนเนสซี"
    },
    {
        songTitle: "Shallow",
        artist: "Lady Gaga and Bradley Cooper",
        correctLyric: "I'm off the deep end, watch as I dive in",
        distractorLyric: "I'm off the deep end, watch as I lie in",
        thaiMeaning: "ฉันอยู่ห่างจากก้นสระ จงมองฉันกระโดดลงไป"
    },
    {
        songTitle: "Seven Nation Army",
        artist: "The White Stripes",
        correctLyric: "I'm gonna fight 'em off",
        distractorLyric: "I'm gonna fight 'em all",
        thaiMeaning: "ฉันจะสู้พวกเขาให้ถอยไป"
    },
    {
        songTitle: "Mr. Jones",
        artist: "Counting Crows",
        correctLyric: "Mr. Jones and me tell each other fairy tales",
        distractorLyric: "Mr. Jones and me tell each other daily tales",
        thaiMeaning: "นายโจนส์กับฉันเล่าป่าแดนนิทานกัน"
    },
    {
        songTitle: "Iris",
        artist: "The Goo Goo Dolls",
        correctLyric: "And you can't fight the tears that ain't coming",
        distractorLyric: "And you can't fight the fears that ain't coming",
        thaiMeaning: "และเธอรับมือกับความช้ำใจที่ไม่อาจหลั่งออกมาไม่ได้"
    },
    {
        songTitle: "Black Hole Sun",
        artist: "Soundgarden",
        correctLyric: "Black hole sun, won't you come",
        distractorLyric: "Black old sun, won't you come",
        thaiMeaning: "ดวงอาทิตย์หลุมดำ ขอเธอจงมาหา"
    },
    {
        songTitle: "Torn",
        artist: "Natalie Imbruglia",
        correctLyric: "I'm all out of faith",
        distractorLyric: "I'm all out of fate",
        thaiMeaning: "ฉันหมดความเชื่อมั่นแล้ว"
    },
    {
        songTitle: "No Scrubs",
        artist: "TLC",
        correctLyric: "No, I don't want no scrub",
        distractorLyric: "No, I don't want no scrubbed",
        thaiMeaning: "ไม่ ฉันไม่อยากได้ชายไม่มีพอ"
    },
    {
        songTitle: "Wannabe",
        artist: "Spice Girls",
        correctLyric: "Tell me what you want, what you really, really want",
        distractorLyric: "Tell me what you want, what you really, really need",
        thaiMeaning: "บอกฉันสิว่าเธอต้องการอะไร สิ่งที่เธอต้องการจริงๆ"
    },
    {
        songTitle: "Toxic",
        artist: "Britney Spears",
        correctLyric: "With a taste of your lips, I'm on a ride",
        distractorLyric: "With a taste of your lips, I'm on a ride home",
        thaiMeaning: "ด้วยรสชาติริมฝีปากของเธอ ฉันกำลังอยู่ในการผจญภัย"
    },
    {
        songTitle: "Crazy",
        artist: "Gnarls Barkley",
        correctLyric: "Maybe I'm crazy",
        distractorLyric: "Maybe I'm hazy",
        thaiMeaning: "บางทีฉันอาจบ้าบิ่น"
    },
    {
        songTitle: "Rehab",
        artist: "Amy Winehouse",
        correctLyric: "They tried to make me go to rehab",
        distractorLyric: "They tried to make me go to the lab",
        thaiMeaning: "พวกเขาพยายามทำให้ฉันไปบำบัด"
    },
    {
        songTitle: "Espresso",
        artist: "Sabrina Carpenter",
        correctLyric: "That's that me espresso",
        distractorLyric: "That's that me expresso",
        thaiMeaning: "นั่นคือฉันในฐานะเอสเปรสโซ"
    },
    {
        songTitle: "As It Was",
        artist: "Harry Styles",
        correctLyric: "In this world, it's just us",
        distractorLyric: "In this world, it's just us two",
        thaiMeaning: "ในโลกนี้มีเพียงพวกเรา"
    },
    {
        songTitle: "Golden",
        artist: "Harry Styles",
        correctLyric: "I know that you're scared",
        distractorLyric: "I know that you're cared",
        thaiMeaning: "ฉันรู้ว่าเธอกลัว"
    },
    {
        songTitle: "Havana",
        artist: "Camila Cabello",
        correctLyric: "Havana, ooh na-na",
        distractorLyric: "Havana, ooh ga-ga",
        thaiMeaning: "ฮาวานา โอ้ นา-นา"
    },
    {
        songTitle: "APT.",
        artist: "Rosé and Bruno Mars",
        correctLyric: "Apateu, apateu",
        distractorLyric: "Aparateu, aparateu",
        thaiMeaning: "อาพาเต อาพาเต"
    },
    {
        songTitle: "Beautiful Things",
        artist: "Benson Boone",
        correctLyric: "Please stay, I want you, I need you",
        distractorLyric: "Please stay, I want you, I see you",
        thaiMeaning: "ขอเธออยู่เถิด ฉันต้องการเธอ ฉันต้องการเธอ"
    },
    {
        songTitle: "Cruel Summer",
        artist: "Taylor Swift",
        correctLyric: "Devils roll the dice, angels roll their eyes",
        distractorLyric: "Devils hold the dice, angels roll their eyes",
        thaiMeaning: "ปีศาจกลิ้งลูกเต๋า เทวดาเบิกตา"
    },
    {
        songTitle: "Riptide",
        artist: "Vance Joy",
        correctLyric: "I was scared of dentists and the dark",
        distractorLyric: "I was scared of tents and the dark",
        thaiMeaning: "ฉันเคยกลัวหมอฟันและความมืด"
    },
    {
        songTitle: "Photograph",
        artist: "Ed Sheeran",
        correctLyric: "We keep this love in a photograph",
        distractorLyric: "We keep this love in a telegraph",
        thaiMeaning: "เรเก็บความรักนี้ไว้ในภาพถ่าย"
    },
    {
        songTitle: "Castle on the Hill",
        artist: "Ed Sheeran",
        correctLyric: "I'm on my way, driving at ninety",
        distractorLyric: "I'm on my way, driving at night time",
        thaiMeaning: "ฉันกำลังเดินทาง ขับรถด้วยความเร็วเก้าสิบ"
    },
    {
        songTitle: "lovely",
        artist: "Billie Eilish and Khalid",
        correctLyric: "You say you feel so lost",
        distractorLyric: "You say you feel so crossed",
        thaiMeaning: "เธอบอกว่ารู้สึกสูญเสียตัวเอง"
    },
    {
        songTitle: "Ocean Eyes",
        artist: "Billie Eilish",
        correctLyric: "I've been watching you",
        distractorLyric: "I've been walking to you",
        thaiMeaning: "ฉันเฝ้ามองเธอมาตลอด"
    },
    {
        songTitle: "God's Plan",
        artist: "Drake",
        correctLyric: "God's plan, God's plan",
        distractorLyric: "Gods plan, gods plan",
        thaiMeaning: "แผนการของพระเจ้า แผนการของพระเจ้า"
    },
    {
        songTitle: "Stan",
        artist: "Eminem",
        correctLyric: "My tea's gone cold, I'm wondering why",
        distractorLyric: "My tea's gone cold, I'm pondering why",
        thaiMeaning: "ชาของฉันเย็นลง ฉันสงสัยว่าทำไม"
    },
    {
        songTitle: "Humble",
        artist: "Kendrick Lamar",
        correctLyric: "Be humble, sit down",
        distractorLyric: "Be humble, stand down",
        thaiMeaning: "จงถ่อมตน ลงนั่งซะ"
    },
    {
        songTitle: "SICKO MODE",
        artist: "Travis Scott",
        correctLyric: "She got a million different ways to say it",
        distractorLyric: "She got a million different ways to play it",
        thaiMeaning: "เธอมีวิธีพูดนับล้านแบบ"
    },
    {
        songTitle: "Lucid Dreams",
        artist: "Juice WRLD",
        correctLyric: "I take prescriptions to make me feel a-ok",
        distractorLyric: "I take descriptions to make me feel a-ok",
        thaiMeaning: "ฉันกินยาตามใบสั่งเพื่อให้รู้สึกโอเค"
    },
    {
        songTitle: "All of Me",
        artist: "John Legend",
        correctLyric: "Give your all to me",
        distractorLyric: "Give your call to me",
        thaiMeaning: "มอบทุกสิ่งในตัวเธอให้ฉัน"
    },
    {
        songTitle: "Thinking of You",
        artist: "Katy Perry",
        correctLyric: "You're like an Indian summer",
        distractorLyric: "You're like an Indian wonder",
        thaiMeaning: "เธอดั่งฤดูร้อนยามปลายฤดู"
    },
    {
        songTitle: "Stay",
        artist: "The Kid LAROI and Justin Bieber",
        correctLyric: "I need you to stay",
        distractorLyric: "I need you to sway",
        thaiMeaning: "ฉันต้องการให้เธออยู่"
    },
    {
        songTitle: "Believer",
        artist: "Imagine Dragons",
        correctLyric: "Pain made me a believer",
        distractorLyric: "Rain made me a believer",
        thaiMeaning: "ความเจ็บปวดทำให้ฉันกลายเป็นผู้เชื่อ"
    },
    {
        songTitle: "Radioactive",
        artist: "Imagine Dragons",
        correctLyric: "I'm waking up, I feel it in my bones",
        distractorLyric: "I'm waking up, I feel it in my tone",
        thaiMeaning: "ฉันตื่นขึ้น รู้สึกได้ถึงแก่นในก้านกระดูก"
    },
    {
        songTitle: "Dog Days Are Over",
        artist: "Florence + the Machine",
        correctLyric: "The dog days are over",
        distractorLyric: "The fog days are over",
        thaiMeaning: "ช่วงเวลาแห่งความยากลำบากได้จบลงแล้ว"
    },
    {
        songTitle: "Valerie",
        artist: "Mark Ronson feat. Amy Winehouse",
        correctLyric: "Why don't you come on over, Valerie",
        distractorLyric: "Why don't you come on closer, Valerie",
        thaiMeaning: "ทำไมเธอไม่มาหา วาเลอรี"
    },
    {
        songTitle: "Dreams",
        artist: "Fleetwood Mac",
        correctLyric: "Thunder only happens when it's raining",
        distractorLyric: "Thunder only happens when it's shining",
        thaiMeaning: "ฟ้าร้องเกิดขึ้นเฉพาะเมื่อฝนตก"
    },
    {
        songTitle: "Don't Dream It's Over",
        artist: "Crowded House",
        correctLyric: "Hey now, hey now, don't dream it's over",
        distractorLyric: "Hey now, hey now, don't dream it's overdone",
        thaiMeaning: "เฮ้ตอนนี้ อย่าฝันว่าทุกอย่างจบลง"
    },
    {
        songTitle: "Demons",
        artist: "Imagine Dragons",
        correctLyric: "Look out for my demons",
        distractorLyric: "Look out for my lemons",
        thaiMeaning: "ระวังปีศาจในตัวฉัน"
    },
    {
        songTitle: "The Sound of Silence",
        artist: "Simon & Garfunkel",
        correctLyric: "Hello darkness, my old friend",
        distractorLyric: "Hello harness, my old friend",
        thaiMeaning: "สวัสดีความมืด เพื่อนเก่าของฉัน"
    }
];
