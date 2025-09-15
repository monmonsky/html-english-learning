// API Functions Module

// Fetch word definition from Dictionary API
async function fetchFromAPI(word) {
    try {
        // Check cache first
        const cached = getCachedWord(word);
        if (cached) {
            console.log('Using cached data for:', word);
            return cached;
        }

        // Show loading
        document.getElementById('loadingState')?.classList.remove('hidden');

        // Fetch from API
        const response = await fetch(`${Config.API_ENDPOINTS.DICTIONARY}${word}`);

        if (!response.ok) {
            throw new Error('Word not found');
        }

        const data = await response.json();

        // Cache the result
        cacheWord(word, data);

        return data;
    } catch (error) {
        console.error('API Error:', error);
        return null;
    } finally {
        document.getElementById('loadingState')?.classList.add('hidden');
    }
}

// Fetch Vocabulary from API
async function fetchVocabularyFromAPI() {
    try {
        console.log('Fetching vocabulary from API...');

        // Check cache first
        const cached = localStorage.getItem('vocabularyCache');
        if (cached) {
            const data = JSON.parse(cached);
            if (data.timestamp && Date.now() - data.timestamp < 7 * 24 * 60 * 60 * 1000) {
                console.log('Using cached vocabulary');
                return data.vocabulary;
            }
        }

        // Fetch SAT/GRE vocabulary words
        const vocabularyWords = [];

        // Common academic/advanced vocabulary
        const advancedWords = [
            'aberration', 'abstruse', 'acumen', 'adroit', 'aesthetic', 'alacrity', 'ambiguous', 'ameliorate',
            'anachronistic', 'apathy', 'arcane', 'ascetic', 'assiduous', 'audacious', 'austere', 'banal',
            'benevolent', 'boorish', 'cacophony', 'capricious', 'caustic', 'chicanery', 'coalesce', 'cogent',
            'compelling', 'connoisseur', 'contentious', 'contrite', 'conundrum', 'copious', 'craven', 'decorum',
            'deferential', 'derivative', 'desiccate', 'didactic', 'diffident', 'dilatory', 'discerning', 'disparate',
            'dogmatic', 'dubious', 'eclectic', 'efficacy', 'elegy', 'eloquent', 'emulate', 'enervate',
            'enigmatic', 'ephemeral', 'equivocal', 'erudite', 'esoteric', 'eulogy', 'evanescent', 'exacerbate',
            'exemplary', 'extant', 'fallacious', 'fastidious', 'fervid', 'flagrant', 'fortuitous', 'garrulous',
            'gratuitous', 'gregarious', 'hackneyed', 'hegemony', 'iconoclast', 'idiosyncrasy', 'immutable', 'impervious',
            'implacable', 'implicit', 'incongruous', 'indifferent', 'ingenuous', 'inimical', 'innocuous', 'insidious',
            'intransigent', 'inveterate', 'laconic', 'laud', 'loquacious', 'lucid', 'magnanimous', 'malfeasance',
            'mercurial', 'meticulous', 'misanthrope', 'mitigate', 'mollify', 'mundane', 'nefarious', 'obdurate',
            'obfuscate', 'obstinate', 'occlude', 'onerous', 'opaque', 'ostentatious', 'paragon', 'partisan',
            'paucity', 'pedantic', 'pernicious', 'perspicacious', 'philanthropic', 'placate', 'platitude', 'plethora',
            'pragmatic', 'precarious', 'predilection', 'prescient', 'prevaricate', 'prodigal', 'prodigious', 'profligate',
            'prolific', 'propitious', 'prudent', 'querulous', 'quixotic', 'recalcitrant', 'redolent', 'reprobate',
            'sagacious', 'salubrious', 'sanguine', 'spurious', 'stolid', 'subjugate', 'substantiate', 'superfluous',
            'surreptitious', 'sycophant', 'taciturn', 'tenuous', 'tirade', 'torpor', 'tractable', 'transient',
            'ubiquitous', 'unscrupulous', 'untenable', 'vacillate', 'venerate', 'veracity', 'verbose', 'vestige',
            'vicarious', 'vilify', 'vindicate', 'virulent', 'vitriolic', 'vociferous', 'wanton', 'zenith'
        ];

        // Fetch definitions for each word (limit to prevent overload)
        const wordsToFetch = advancedWords.slice(0, 50);

        for (const word of wordsToFetch) {
            try {
                const response = await fetch(`${Config.API_ENDPOINTS.DICTIONARY}${word}`);
                if (response.ok) {
                    const data = await response.json();
                    if (data && data[0]) {
                        const meanings = data[0].meanings[0];
                        const definition = meanings?.definitions[0];

                        vocabularyWords.push({
                            id: `vocab_api_${word}`,
                            word: word,
                            meaning: definition?.definition || 'Advanced vocabulary word',
                            example: definition?.example || '',
                            category: 'advanced',
                            source: 'api',
                            type: meanings?.partOfSpeech || 'word'
                        });
                    }
                }
            } catch (err) {
                // Fallback for words that fail
                vocabularyWords.push({
                    id: `vocab_api_${word}`,
                    word: word,
                    meaning: 'Advanced vocabulary word',
                    example: '',
                    category: 'advanced',
                    source: 'api',
                    type: 'word'
                });
            }

            // Small delay to avoid API rate limiting
            await new Promise(resolve => setTimeout(resolve, 100));
        }

        // Cache the results
        try {
            localStorage.setItem('vocabularyCache', JSON.stringify({
                vocabulary: vocabularyWords,
                timestamp: Date.now()
            }));
        } catch (e) {
            console.error('Error caching vocabulary:', e);
        }

        console.log(`Fetched ${vocabularyWords.length} vocabulary words`);
        return vocabularyWords;

    } catch (error) {
        console.error('Error fetching vocabulary:', error);
        return [];
    }
}

// Fetch Common English Words from APIs
async function fetchWordList() {
    try {
        // Try to get from localStorage first
        const cached = localStorage.getItem('wordListCache');
        if (cached) {
            try {
                const data = JSON.parse(cached);
                if (data.words && Array.isArray(data.words) && Date.now() - data.timestamp < Config.WORD_LIST_CACHE_DURATION) {
                    State.wordListCache = data.words;
                    console.log('Loaded', State.wordListCache.length, 'words from cache');
                    return;
                }
            } catch (e) {
                console.error('Error parsing cached word list:', e);
                localStorage.removeItem('wordListCache');
            }
        }

        console.log('Fetching word list from API...');

        // Fetch common English words from GitHub
        const response = await fetch(Config.API_ENDPOINTS.WORD_LIST);

        if (response.ok) {
            const text = await response.text();
            const words = text.split('\n')
                .map(word => word.trim())
                .filter(word => word && word.length > 2);

            console.log('Fetched', words.length, 'words from API');

            // Create word objects - limit for better performance
            State.wordListCache = words.slice(0, Config.MAX_WORD_LIST_SIZE).map((word, index) => ({
                id: `word_${index + 10000}`,
                word: word.toLowerCase(),
                category: 'common',
                source: 'wordlist',
                frequency: index < 500 ? 'very high' : index < 1000 ? 'high' : index < 2000 ? 'medium' : 'low'
            }));

            // Cache the word list
            try {
                localStorage.setItem('wordListCache', JSON.stringify({
                    words: State.wordListCache,
                    timestamp: Date.now()
                }));
                console.log('Cached', State.wordListCache.length, 'words');
            } catch (e) {
                console.error('Error caching word list:', e);
            }
        } else {
            console.error('Failed to fetch word list, status:', response.status);
            State.wordListCache = [];
        }
    } catch (error) {
        console.error('Error fetching word list:', error);
        State.wordListCache = [];
    }
}

// Fetch Word Details with Datamuse API
async function fetchWordDetails(word) {
    try {
        // Get synonyms, definitions, and related words
        const [meanings, sounds] = await Promise.all([
            fetch(`${Config.API_ENDPOINTS.DATAMUSE}?sp=${word}&md=d&max=1`),
            fetch(`${Config.API_ENDPOINTS.DATAMUSE}?sl=${word}&max=5`)
        ]);

        const meaningsData = await meanings.json();
        const soundsData = await sounds.json();

        if (meaningsData.length > 0) {
            return {
                word: word,
                definitions: meaningsData[0].defs || [],
                soundsLike: soundsData.map(w => w.word)
            };
        }
    } catch (error) {
        console.error('Error fetching word details:', error);
    }
    return null;
}

// Dynamic pattern-based translation with rules
function translateWithPatterns(originalText, lowerText) {
    const words = lowerText.split(/\s+/);
    const translatedWords = [];

    // Indonesian grammar patterns
    const patterns = {
        // Tense indicators
        tenseMarkers: {
            'sudah': 'have/has',
            'telah': 'have/has',
            'akan': 'will',
            'sedang': 'is/are/am',
            'lagi': 'is/are/am',
            'belum': 'haven\'t/hasn\'t',
            'baru': 'just',
            'masih': 'still'
        },

        // Question patterns
        questionPatterns: [
            { pattern: /^apakah\s+(.+?)\s+(sudah|telah)\s+(.+)/, transform: (matches) => `have ${matches[1]} ${matches[3]}?` },
            { pattern: /^apakah\s+(.+?)\s+akan\s+(.+)/, transform: (matches) => `will ${matches[1]} ${matches[2]}?` },
            { pattern: /^apakah\s+(.+?)\s+(sedang|lagi)\s+(.+)/, transform: (matches) => `is ${matches[1]} ${matches[3]}?` },
            { pattern: /^apakah\s+(.+)/, transform: (matches) => `do/does ${matches[1]}?` },
            { pattern: /^(apa|siapa|dimana|kapan|kenapa|mengapa|bagaimana|berapa)\s+(.+)/, transform: (matches) => `${matches[1]} ${matches[2]}?` }
        ],

        // Verb conjugation rules
        verbRules: {
            'me-': 'active verb',
            'di-': 'passive verb',
            'ber-': 'intransitive verb',
            'ter-': 'accidental/superlative',
            '-kan': 'causative',
            '-i': 'repetitive/locative'
        }
    };

    // Check question patterns first
    for (const qPattern of patterns.questionPatterns) {
        const match = lowerText.match(qPattern.pattern);
        if (match) {
            // Translate the matched parts
            const translatedParts = match.slice(1).map(part => {
                if (part && indonesianDictionary[part]) {
                    return indonesianDictionary[part].split('/')[0];
                }
                return part;
            });

            // Apply transformation
            let result = qPattern.transform(translatedParts);

            // Translate remaining words in the result
            result = result.split(' ').map(word => {
                const cleanWord = word.replace('?', '');
                if (indonesianDictionary[cleanWord]) {
                    return indonesianDictionary[cleanWord].split('/')[0] + (word.endsWith('?') ? '?' : '');
                }
                return word;
            }).join(' ');

            return {
                originalText: originalText,
                translatedText: result,
                source: 'pattern'
            };
        }
    }

    // Process word by word with context
    for (let i = 0; i < words.length; i++) {
        const word = words[i];
        const nextWord = words[i + 1];
        const prevWord = words[i - 1];

        // Check multi-word phrases
        if (i < words.length - 2) {
            const threeWords = words.slice(i, i + 3).join(' ');
            if (indonesianDictionary[threeWords]) {
                translatedWords.push(indonesianDictionary[threeWords]);
                i += 2;
                continue;
            }
        }

        if (nextWord) {
            const twoWords = word + ' ' + nextWord;
            if (indonesianDictionary[twoWords]) {
                translatedWords.push(indonesianDictionary[twoWords]);
                i++;
                continue;
            }
        }

        // Handle possessive suffixes (-ku, -mu, -nya)
        if (word.endsWith('ku')) {
            const root = word.slice(0, -2);
            if (indonesianDictionary[root]) {
                translatedWords.push('my');
                translatedWords.push(indonesianDictionary[root].split('/')[0]);
                continue;
            }
        } else if (word.endsWith('mu')) {
            const root = word.slice(0, -2);
            if (indonesianDictionary[root]) {
                translatedWords.push('your');
                translatedWords.push(indonesianDictionary[root].split('/')[0]);
                continue;
            }
        } else if (word.endsWith('nya')) {
            const root = word.slice(0, -3);
            if (indonesianDictionary[root]) {
                translatedWords.push('his/her');
                translatedWords.push(indonesianDictionary[root].split('/')[0]);
                continue;
            }
        }

        // Apply verb prefix/suffix rules
        let translated = false;
        if (word.length > 3) {
            for (const [prefix, meaning] of Object.entries(patterns.verbRules)) {
                if (prefix.startsWith('-') && word.endsWith(prefix.slice(1))) {
                    // Handle suffix
                    const root = word.slice(0, -prefix.length + 1);
                    if (indonesianDictionary[root]) {
                        translatedWords.push(indonesianDictionary[root].split('/')[0]);
                        translated = true;
                        break;
                    }
                } else if (!prefix.startsWith('-') && word.startsWith(prefix)) {
                    // Handle prefix
                    const root = word.slice(prefix.length);
                    if (indonesianDictionary[root]) {
                        // Check context for better translation
                        const baseTranslation = indonesianDictionary[root].split('/')[0];
                        if (prevWord === 'sedang' || prevWord === 'lagi') {
                            // Already handled by tense markers
                            translatedWords.push(baseTranslation);
                        } else if (prevWord === 'sudah' || prevWord === 'telah') {
                            // Past tense
                            if (baseTranslation === 'cry') translatedWords.push('cried');
                            else if (baseTranslation === 'laugh') translatedWords.push('laughed');
                            else if (baseTranslation === 'smile') translatedWords.push('smiled');
                            else if (baseTranslation.endsWith('e')) translatedWords.push(baseTranslation + 'd');
                            else translatedWords.push(baseTranslation + 'ed');
                        } else {
                            // Default to base form or past based on context
                            if (baseTranslation === 'cry') translatedWords.push('cried');
                            else translatedWords.push(baseTranslation);
                        }
                        translated = true;
                        break;
                    }
                }
            }
        }

        if (!translated) {
            // Check tense markers and adjust following verb
            if (patterns.tenseMarkers[word] && nextWord) {
                if (word === 'sudah' || word === 'telah') {
                    translatedWords.push('have');
                    if (indonesianDictionary[nextWord]) {
                        const verb = indonesianDictionary[nextWord].split('/')[0];
                        // Skip the next word as we'll handle it here
                        i++;
                        // Convert to past participle (simplified)
                        if (verb === 'eat') translatedWords.push('eaten');
                        else if (verb === 'go') translatedWords.push('gone');
                        else if (verb === 'buy') translatedWords.push('bought');
                        else if (verb === 'see') translatedWords.push('seen');
                        else if (verb === 'take') translatedWords.push('taken');
                        else if (verb === 'write') translatedWords.push('written');
                        else if (verb === 'speak') translatedWords.push('spoken');
                        else if (verb.endsWith('e')) translatedWords.push(verb + 'd');
                        else translatedWords.push(verb + 'ed');
                        continue;
                    }
                } else if (word === 'sedang' || word === 'lagi') {
                    translatedWords.push('is');
                    if (indonesianDictionary[nextWord]) {
                        const verb = indonesianDictionary[nextWord].split('/')[0];
                        i++;
                        // Convert to -ing form
                        if (verb.endsWith('e')) translatedWords.push(verb.slice(0, -1) + 'ing');
                        else translatedWords.push(verb + 'ing');
                        continue;
                    }
                } else if (word === 'akan') {
                    translatedWords.push('will');
                    continue;
                }
            }

            // Direct dictionary lookup
            if (indonesianDictionary[word]) {
                const translation = indonesianDictionary[word];
                if (translation.includes('/')) {
                    translatedWords.push(translation.split('/')[0]);
                } else {
                    translatedWords.push(translation);
                }
            } else {
                translatedWords.push(word);
            }
        }
    }

    // Post-process for better grammar
    let result = translatedWords.join(' ');

    // Add question mark for questions
    if (lowerText.match(/^(apakah|apa|siapa|dimana|kapan|kenapa|mengapa|bagaimana|berapa)/)) {
        if (!result.endsWith('?')) {
            result += '?';
        }
    }

    // Fix common grammar issues
    result = result.replace(/\bI is\b/g, 'I am');
    result = result.replace(/\bhe is go\b/g, 'he goes');
    result = result.replace(/\bshe is go\b/g, 'she goes');
    result = result.replace(/\bthey is\b/g, 'they are');
    result = result.replace(/\bwe is\b/g, 'we are');
    result = result.replace(/\byou is\b/g, 'you are');

    return {
        originalText: originalText,
        translatedText: result,
        source: 'pattern'
    };
}

// Simple Indonesian to English dictionary for common words and phrases
const indonesianDictionary = {
    // Common phrases - more natural translations
    'apakah sudah makan': 'have you eaten?',
    'sudah makan belum': 'have you eaten yet?',
    'mau makan apa': 'what do you want to eat?',
    'mau kemana': 'where are you going?',
    'dari mana': 'where are you from?',
    'lagi apa': 'what are you doing?',
    'sedang apa': 'what are you doing?',
    'bagaimana kabarnya': 'how are you?',
    'apa kabar': 'how are you?',
    'baik-baik saja': 'I\'m fine',
    'terima kasih': 'thank you',
    'sama-sama': 'you\'re welcome',
    'selamat pagi': 'good morning',
    'selamat siang': 'good afternoon',
    'selamat sore': 'good evening',
    'selamat malam': 'good night',
    'selamat tidur': 'sleep well',
    'sampai jumpa': 'see you',
    'sampai bertemu lagi': 'see you again',
    'adik saya membeli sepatu baru': 'my sister/brother bought new shoes',
    'kakak saya pergi ke sekolah': 'my older sibling went to school',
    'ibu saya memasak nasi goreng': 'my mom cooked fried rice',
    'ayah saya bekerja di kantor': 'my dad works at the office',
    'saya pernah kesana': 'I\'ve been there',
    'saya pergi belanja kemarin': 'I went shopping yesterday',
    'saya sudah makan kemarin': 'I ate yesterday',
    'saya sudah makan': 'I already ate',
    'sudah makan': 'already ate',
    'belum makan': 'haven\'t eaten',
    'saya belum makan': 'I haven\'t eaten yet',
    'saya akan makan': 'I will eat',
    'saya sedang makan': 'I\'m eating',
    'dia sedang tidur': 'he/she is sleeping',
    'mereka pergi ke pasar': 'they went to the market',
    'kami pulang besok': 'we\'re going home tomorrow',
    'mau pergi': 'want to go',
    'tidak mau': 'don\'t want',
    'boleh tidak': 'may I?',
    'bisa tidak': 'can you?',
    'ada apa': 'what\'s wrong?',
    'kenapa tidak': 'why not?',
    'berapa harganya': 'how much is it?',
    'dimana toiletnya': 'where is the toilet?',
    'jam berapa': 'what time?',
    'kapan kita pergi': 'when are we going?',

    // Common words
    'saya': 'I/me',
    'kamu': 'you',
    'dia': 'he/she',
    'kami': 'we',
    'mereka': 'they',
    'ini': 'this',
    'itu': 'that',
    'pernah': 'ever/have been',
    'kesana': 'there/to there',
    'kesini': 'here/to here',
    'pergi': 'go',
    'apakah': 'do/does/did/have/has/is/are',
    'apa': 'what',
    'siapa': 'who',
    'dimana': 'where',
    'kemana': 'where to',
    'darimana': 'from where',
    'kapan': 'when',
    'mengapa': 'why',
    'kenapa': 'why',
    'bagaimana': 'how',
    'berapa': 'how much/many',
    'yang': 'which/that',
    'mana': 'which',
    'belanja': 'shopping',
    'membeli': 'buy/bought',
    'menjual': 'sell/sold',
    'memasak': 'cook/cooked',
    'memakan': 'eating',
    'meminum': 'drinking',
    'membaca': 'reading',
    'menulis': 'writing',
    'mendengar': 'hearing',
    'melihat': 'seeing',
    'berbicara': 'speaking',
    'berjalan': 'walking',
    'berlari': 'running',
    'bekerja': 'working',
    'belajar': 'studying',
    'menangis': 'cry/cried/crying',
    'tertawa': 'laugh/laughed/laughing',
    'tersenyum': 'smile/smiled/smiling',
    'bermain': 'playing',
    'menonton': 'watching',
    'menunggu': 'waiting',
    'mencari': 'searching',
    'menemukan': 'finding',
    'membawa': 'bringing',
    'mengambil': 'taking',
    'memberikan': 'giving',
    'menerima': 'receiving',
    'membantu': 'helping',
    'bertanya': 'asking',
    'menjawab': 'answering',
    'sepatu': 'shoes',
    'baru': 'new',
    'lama': 'old/long time',
    'sekolah': 'school',
    'rumah': 'house/home',
    'kantor': 'office',
    'pasar': 'market',
    'toko': 'store',
    'jalan': 'street/road',
    'mobil': 'car',
    'motor': 'motorcycle',
    'sepeda': 'bicycle',
    'kemarin': 'yesterday',
    'kemaren': 'yesterday',
    'sudah': 'already/done',
    'belum': 'not yet',
    'akan': 'will',
    'sedang': 'currently/now',
    'makan': 'eat/eating/ate',
    'minum': 'drink/drinking/drank',
    'tidur': 'sleep/sleeping/slept',
    'bangun': 'wake up/woke up',
    'duduk': 'sit/sitting',
    'berdiri': 'stand/standing',
    'pergi': 'go/going/went',
    'datang': 'come/coming/came',
    'pulang': 'go home/going home',
    'kembali': 'return/back',
    'masuk': 'enter/in',
    'keluar': 'exit/out',
    'naik': 'go up/ride',
    'turun': 'go down/get off',
    'buka': 'open',
    'tutup': 'close',
    'mulai': 'start',
    'selesai': 'finish',
    'berhenti': 'stop',
    'lanjut': 'continue',
    'tidur': 'sleep',
    'bangun': 'wake up',
    'bekerja': 'work',
    'belajar': 'study/learn',
    'membaca': 'read',
    'menulis': 'write',
    'berbicara': 'speak',
    'berjalan': 'walk',
    'berlari': 'run',
    'datang': 'come',
    'pulang': 'go home',
    'rumah': 'house/home',
    'sekolah': 'school',
    'kantor': 'office',
    'pasar': 'market',
    'toko': 'shop/store',
    'pagi': 'morning',
    'siang': 'afternoon',
    'sore': 'evening',
    'malam': 'night',
    'hari': 'day',
    'minggu': 'week',
    'bulan': 'month',
    'tahun': 'year',
    'sekarang': 'now',
    'nanti': 'later',
    'tadi': 'earlier',
    'besok': 'tomorrow',
    'lusa': 'day after tomorrow',
    'besar': 'big',
    'kecil': 'small',
    'panjang': 'long',
    'pendek': 'short',
    'tinggi': 'tall/high',
    'rendah': 'low/short',
    'cepat': 'fast',
    'lambat': 'slow',
    'panas': 'hot',
    'dingin': 'cold',
    'baik': 'good',
    'buruk': 'bad',
    'bagus': 'nice/good',
    'jelek': 'ugly/bad',
    'cantik': 'beautiful',
    'tampan': 'handsome',
    'senang': 'happy',
    'sedih': 'sad',
    'marah': 'angry',
    'takut': 'afraid',
    'berani': 'brave',
    'ayah': 'father/dad',
    'ibu': 'mother/mom',
    'anak': 'child',
    'kakak': 'older sister/brother',
    'adik': 'younger sister/brother',
    'adikku': 'my sister/brother',
    'kakakku': 'my older sister/brother',
    'ibuku': 'my mom',
    'ayahku': 'my dad',
    'anakku': 'my child',
    'teman': 'friend',
    'guru': 'teacher',
    'dokter': 'doctor',
    'nasi': 'rice',
    'air': 'water',
    'roti': 'bread',
    'kopi': 'coffee',
    'teh': 'tea',
    'susu': 'milk',
    'dengan': 'with',
    'tanpa': 'without',
    'untuk': 'for',
    'dari': 'from',
    'ke': 'to',
    'di': 'at/in',
    'pada': 'on/at',
    'adalah': 'is/are',
    'dan': 'and',
    'atau': 'or',
    'tetapi': 'but',
    'tapi': 'but',
    'karena': 'because',
    'jika': 'if',
    'kalau': 'if/when',
    'ketika': 'when',
    'sangat': 'very',
    'sekali': 'very',
    'lebih': 'more',
    'kurang': 'less',
    'paling': 'most',
    'tidak': 'no/not/don\'t',
    'tak': 'not',
    'jangan': 'don\'t',
    'bukan': 'not (for nouns)',
    'belum': 'not yet',
    'ya': 'yes',
    'iya': 'yes',
    'baik': 'good/okay',
    'oke': 'okay',
    'mau': 'want',
    'ingin': 'want to',
    'suka': 'like',
    'bisa': 'can',
    'boleh': 'may/allowed',
    'harus': 'must',
    'perlu': 'need',
    'butuh': 'need',
    'ada': 'there is/have',
    'punya': 'have/own',
    'milik': 'belong to',
    'berapa': 'how many/much'
};

// Translate Indonesian to English using API first, then fallback to patterns
async function translateToEnglish(text) {
    try {
        console.log('Translating:', text);
        const lowerText = text.toLowerCase().trim();

        // Try Lingva Translate API (free, no key required)
        try {
            const lingvaResponse = await fetch(`https://lingva.ml/api/v1/id/en/${encodeURIComponent(text)}`);

            if (lingvaResponse.ok) {
                const data = await lingvaResponse.json();
                if (data.translation) {
                    console.log('Lingva API success');
                    return {
                        originalText: text,
                        translatedText: data.translation,
                        source: 'lingva'
                    };
                }
            }
        } catch (lingvaError) {
            console.log('Lingva failed, trying alternative APIs');
        }

        // Try MyMemory Translation API
        try {
            const response = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=id|en`);

            if (response.ok) {
                const data = await response.json();
                console.log('MyMemory API response:', data);

                if (data.responseStatus === 200 && data.responseData && data.responseData.translatedText) {
                    // Clean up the translation
                    let translatedText = data.responseData.translatedText;

                    // Don't use if it's just returning the same text
                    if (translatedText.toLowerCase() !== text.toLowerCase()) {
                        return {
                            originalText: text,
                            translatedText: translatedText,
                            source: 'mymemory'
                        };
                    }
                }
            }
        } catch (apiError) {
            console.log('MyMemory API failed:', apiError.message);
        }

        // Fallback to pattern-based translation
        console.log('APIs failed, using pattern-based translation');

        // Check exact phrase match first
        if (indonesianDictionary[lowerText]) {
            return {
                originalText: text,
                translatedText: indonesianDictionary[lowerText],
                source: 'dictionary'
            };
        }

        // Use dynamic pattern matching
        return translateWithPatterns(text, lowerText);

        // If all fails, return a basic translation attempt
        return {
            originalText: text,
            translatedText: `[Translation pending for: ${text}]`,
            source: 'pending'
        };

    } catch (error) {
        console.error('Translation error:', error);
        return null;
    }
}

// Search Online for Words
async function searchOnline(searchTerm) {
    if (!searchTerm || searchTerm.length < 2) return;

    console.log('Searching for:', searchTerm);

    // Show loading overlay
    const loadingOverlay = document.getElementById('searchLoadingOverlay');
    if (loadingOverlay) {
        loadingOverlay.classList.remove('hidden');
    }

    // Update search status
    document.getElementById('searchStatus')?.classList.remove('hidden');
    document.getElementById('searchStatusText').textContent = 'Searching online...';

    try {
        // Check if it's Indonesian text
        const isIndonesian = detectIndonesian(searchTerm);
        console.log('Is Indonesian?', isIndonesian);

        if (isIndonesian) {
            // Update loading text
            const loadingText = document.getElementById('searchLoadingText');
            if (loadingText) {
                loadingText.textContent = 'Translating Indonesian text...';
            }

            const translated = await translateToEnglish(searchTerm);
            if (translated && translated.translatedText) {
                // Update loading text
                if (loadingText) {
                    loadingText.textContent = 'Extracting verb forms...';
                }
                State.onlineResults = [{
                    id: Date.now(),
                    word: searchTerm,
                    meaning: translated.translatedText,
                    type: 'translation',
                    category: 'online'
                }];

                // Extract and add verb forms if present in the translation
                const verbs = extractVerbForms(translated.translatedText);
                if (verbs.length > 0) {
                    verbs.forEach(verb => {
                        State.onlineResults.push({
                            id: Date.now() + Math.random(),
                            ...verb,
                            category: 'online',
                            highlighted: true,
                            foundForm: verb.foundForm || 'base',
                            description: `Found in translation: "${translated.translatedText}"`
                        });
                    });
                }

                console.log('Online results after translation:', State.onlineResults);

                // Hide loading overlay
                if (loadingOverlay) {
                    loadingOverlay.classList.add('hidden');
                }

                // Switch to online category to show results
                State.currentCategory = 'online';
                updateCategoryButtons();
                loadContent();
                document.getElementById('searchStatusText').textContent =
                    verbs.length > 0 ? `Translation found with ${verbs.length} verb form${verbs.length > 1 ? 's' : ''}` : 'Translation found';
                return;
            } else {
                // Fallback: show that it's Indonesian but couldn't translate
                console.log('Translation failed, showing fallback');
                State.onlineResults = [{
                    id: Date.now(),
                    word: searchTerm,
                    meaning: 'Translation service temporarily unavailable. Try again later.',
                    type: 'translation',
                    category: 'online'
                }];
                // Hide loading overlay
                if (loadingOverlay) {
                    loadingOverlay.classList.add('hidden');
                }

                // Switch to online category to show results
                State.currentCategory = 'online';
                updateCategoryButtons();
                loadContent();
                document.getElementById('searchStatusText').textContent = 'Indonesian detected - translation service issue';
                return;
            }
        }

        // Update loading text for English search
        const loadingText = document.getElementById('searchLoadingText');
        if (loadingText) {
            loadingText.textContent = 'Searching dictionary API...';
        }

        // Search for English word
        const results = await fetchFromAPI(searchTerm);
        if (results && results[0]) {
            State.onlineResults = [];

            results.forEach(result => {
                result.meanings?.forEach(meaning => {
                    meaning.definitions?.forEach(def => {
                        State.onlineResults.push({
                            id: Date.now() + Math.random(),
                            word: result.word,
                            phonetic: result.phonetic || '',
                            partOfSpeech: meaning.partOfSpeech || '',
                            definition: def.definition,
                            example: def.example || '',
                            synonyms: def.synonyms?.slice(0, 3).join(', ') || '',
                            category: 'online'
                        });
                    });
                });
            });

            if (State.onlineResults.length > 0) {
                // Hide loading overlay
                if (loadingOverlay) {
                    loadingOverlay.classList.add('hidden');
                }

                // Switch to online category to show results
                State.currentCategory = 'online';
                updateCategoryButtons();
                loadContent();
                document.getElementById('searchStatusText').textContent =
                    `Found ${State.onlineResults.length} definitions online`;
            }
        } else {
            // Try Datamuse API as fallback
            const datamuseResults = await fetchWordDetails(searchTerm);
            if (datamuseResults) {
                State.onlineResults = [{
                    id: Date.now(),
                    word: searchTerm,
                    definition: datamuseResults.definition || 'No definition available',
                    synonyms: datamuseResults.synonyms || '',
                    category: 'online'
                }];
                // Switch to online category to show results
                State.currentCategory = 'online';
                updateCategoryButtons();
                loadContent();
                document.getElementById('searchStatusText').textContent = 'Found in alternative dictionary';
            } else {
                State.onlineResults = [];
                document.getElementById('searchStatusText').textContent = 'No results found online';
            }
        }
    } catch (error) {
        console.error('Search error:', error);
        document.getElementById('searchStatusText').textContent = 'Search failed. Try again.';
    } finally {
        // Always hide loading overlay
        const loadingOverlay = document.getElementById('searchLoadingOverlay');
        if (loadingOverlay) {
            loadingOverlay.classList.add('hidden');
        }
    }
}

// Helper function to detect Indonesian text
function detectIndonesian(text) {
    const indonesianWords = [
        'saya', 'anda', 'dia', 'kami', 'mereka', 'ini', 'itu', 'di', 'ke', 'dari',
        'untuk', 'dengan', 'pada', 'adalah', 'sudah', 'belum', 'akan', 'bisa', 'harus',
        'makan', 'minum', 'pergi', 'datang', 'tidur', 'bangun', 'bekerja', 'belajar',
        'membaca', 'menulis', 'berbicara', 'mendengar', 'melihat', 'berjalan', 'berlari',
        'rumah', 'sekolah', 'kantor', 'pasar', 'jalan', 'mobil', 'motor', 'sepeda',
        'ayah', 'ibu', 'anak', 'kakak', 'adik', 'teman', 'guru', 'dokter',
        'nasi', 'air', 'roti', 'buah', 'sayur', 'daging', 'ikan', 'garam',
        'besar', 'kecil', 'panjang', 'pendek', 'tinggi', 'rendah', 'cepat', 'lambat',
        'baik', 'buruk', 'bagus', 'jelek', 'panas', 'dingin', 'baru', 'lama',
        'hari', 'minggu', 'bulan', 'tahun', 'pagi', 'siang', 'sore', 'malam',
        'kemarin', 'kemaren', 'hari ini', 'besok', 'sekarang', 'nanti', 'tadi',
        'sangat', 'sekali', 'agak', 'terlalu', 'paling', 'lebih', 'kurang',
        'semua', 'banyak', 'sedikit', 'beberapa', 'setiap', 'tidak', 'bukan', 'belum',
        'jika', 'kalau', 'ketika', 'karena', 'sebab', 'agar', 'supaya', 'untuk',
        'tetapi', 'tapi', 'namun', 'atau', 'serta', 'juga', 'pun', 'bahkan',
        'begitu', 'demikian', 'seperti', 'bagaimana', 'mengapa', 'kapan', 'dimana',
        'siapa', 'apa', 'yang', 'mana', 'berapa', 'kenapa', 'disini', 'disana',
        'diatas', 'dibawah', 'didalam', 'diluar', 'depan', 'belakang', 'samping',
        'antara', 'diantara', 'dekat', 'jauh', 'sekitar',
        'membeli', 'menjual', 'belanja', 'bayar', 'harga', 'murah', 'mahal',
        'uang', 'rupiah', 'ribu', 'juta', 'gratis',
        // Additional common Indonesian words
        'pernah', 'kesana', 'kesini', 'sedang', 'lagi', 'masih', 'punya', 'ada',
        'boleh', 'mau', 'ingin', 'suka', 'cinta', 'sayang', 'butuh', 'perlu',
        'bawa', 'ambil', 'kasih', 'beri', 'terima', 'dapat', 'kembali', 'pulang',
        'naik', 'turun', 'masuk', 'keluar', 'duduk', 'berdiri', 'lari', 'jalan',
        'bicara', 'bilang', 'kata', 'tanya', 'jawab', 'balas', 'sambung', 'putus',
        'mulai', 'selesai', 'habis', 'cukup', 'sama', 'beda', 'lain', 'sendiri',
        'bersama', 'bareng', 'dulu', 'terus', 'lalu', 'kemudian', 'akhirnya',
        'memang', 'tentu', 'pasti', 'mungkin', 'kira', 'rasa', 'pikir', 'ingat',
        'lupa', 'tahu', 'kenal', 'paham', 'mengerti', 'bingung', 'heran', 'kaget',
        'senang', 'sedih', 'marah', 'takut', 'berani', 'malu', 'bangga', 'puas'
    ];

    const words = text.toLowerCase().split(/\s+/);
    const indonesianCount = words.filter(word => indonesianWords.includes(word)).length;
    return indonesianCount >= 1; // If at least 1 Indonesian word is found
}

// Helper function to extract verb forms from text dynamically
function extractVerbForms(text) {
    const verbs = [];

    // Check if text is valid
    if (!text || typeof text !== 'string') {
        return verbs;
    }

    const words = text.toLowerCase().split(/\s+/);
    const foundVerbs = new Set(); // To avoid duplicates

    console.log('Extracting verbs from:', text);
    console.log('Words found:', words);

    // Dynamic verb patterns for English
    const verbPatterns = {
        // Regular past tense patterns
        regularPast: /^(.+)(ed|ied)$/,
        // Present continuous patterns
        continuous: /^(.+)ing$/,
        // Common irregular past patterns
        irregularPatterns: [
            { pattern: /^(.+)ought$/, base: (match) => match[1] + 'ing' }, // bought -> buy, thought -> think
            { pattern: /^(.+)ent$/, base: (match) => match[1] + 'end' }, // went -> go, sent -> send
            { pattern: /^(.+)ept$/, base: (match) => match[1] + 'eep' }, // kept -> keep, slept -> sleep
            { pattern: /^(.+)elt$/, base: (match) => match[1] + 'eel' }, // felt -> feel
        ]
    };

    // First, check against database verbs
    const verbDatabase = database.verbs || [];

    verbDatabase.forEach(verb => {
        // Check V1
        if (words.includes(verb.v1.toLowerCase())) {
            if (!foundVerbs.has(verb.id)) {
                foundVerbs.add(verb.id);
                verbs.push({
                    id: verb.id || Date.now() + Math.random(),
                    v1: verb.v1,
                    v2: verb.v2,
                    v3: verb.v3,
                    meaning: verb.meaning,
                    type: verb.type,
                    category: 'verbs',
                    highlighted: true,
                    foundForm: 'V1'
                });
                console.log('Found verb by V1:', verb.v1);
            }
        }

        // Check V2 (handle multiple forms like was/were)
        const v2Forms = verb.v2.toLowerCase().split('/');
        v2Forms.forEach(v2Form => {
            if (words.includes(v2Form.trim())) {
                if (!foundVerbs.has(verb.id)) {
                    foundVerbs.add(verb.id);
                    verbs.push({
                        id: verb.id || Date.now() + Math.random(),
                        v1: verb.v1,
                        v2: verb.v2,
                        v3: verb.v3,
                        meaning: verb.meaning,
                        type: verb.type,
                        category: 'verbs',
                        highlighted: true,
                        foundForm: 'V2'
                    });
                    console.log('Found verb by V2:', v2Form);
                }
            }
        });

        // Check V3 (handle multiple forms like got/gotten)
        const v3Forms = verb.v3.toLowerCase().split('/');
        v3Forms.forEach(v3Form => {
            if (words.includes(v3Form.trim())) {
                if (!foundVerbs.has(verb.id)) {
                    foundVerbs.add(verb.id);
                    verbs.push({
                        id: verb.id || Date.now() + Math.random(),
                        v1: verb.v1,
                        v2: verb.v2,
                        v3: verb.v3,
                        meaning: verb.meaning,
                        type: verb.type,
                        category: 'verbs',
                        highlighted: true,
                        foundForm: 'V3'
                    });
                    console.log('Found verb by V3:', v3Form);
                }
            }
        });
    });

    // Dynamic verb detection for words not in database
    words.forEach(word => {
        // Skip if already found in database
        if (Array.from(foundVerbs).some(id => {
            const verb = verbDatabase.find(v => v.id === id);
            return verb && (
                verb.v1.toLowerCase() === word ||
                verb.v2.toLowerCase().includes(word) ||
                verb.v3.toLowerCase().includes(word)
            );
        })) {
            return;
        }

        // Check for regular past tense (-ed endings)
        if (word.endsWith('ed') && word.length > 3) {
            let baseForm = '';
            let v2Form = word;
            let v3Form = word;

            // Handle different -ed patterns
            if (word.endsWith('ied')) {
                // cried -> cry, tried -> try
                baseForm = word.slice(0, -3) + 'y';
            } else if (word.endsWith('pped') || word.endsWith('tted') || word.endsWith('nned')) {
                // stopped -> stop, spotted -> spot, planned -> plan
                baseForm = word.slice(0, -3);
            } else if (word.endsWith('ed')) {
                // Regular -ed: walked -> walk, talked -> talk
                const base = word.slice(0, -2);
                // Check if base ends with 'e'
                if (base.endsWith('e')) {
                    baseForm = base; // liked -> like
                } else {
                    baseForm = base;
                }
            }

            if (baseForm && !foundVerbs.has(`dynamic_${word}`)) {
                foundVerbs.add(`dynamic_${word}`);
                verbs.push({
                    id: `dynamic_${Date.now()}_${Math.random()}`,
                    v1: baseForm,
                    v2: v2Form,
                    v3: v3Form,
                    meaning: `${baseForm} (detected)`,
                    type: 'regular',
                    category: 'verbs',
                    highlighted: true,
                    foundForm: 'V2',
                    isDynamic: true,
                    description: `Dynamically detected verb: "${baseForm}" from past form "${word}"`
                });
                console.log(`Dynamically detected regular verb: ${baseForm} from ${word}`);
            }
        }

        // Check for present continuous (-ing endings)
        if (word.endsWith('ing') && word.length > 4) {
            let baseForm = '';

            // Handle different -ing patterns
            if (word.endsWith('ying')) {
                // crying -> cry, trying -> try
                baseForm = word.slice(0, -4) + 'y';
            } else if (word.endsWith('tting') || word.endsWith('nning') || word.endsWith('pping')) {
                // sitting -> sit, running -> run, stopping -> stop
                baseForm = word.slice(0, -4);
            } else if (word.endsWith('ing')) {
                const base = word.slice(0, -3);
                // Check common patterns
                if (base.endsWith('e')) {
                    baseForm = base; // coming -> come
                } else {
                    baseForm = base; // walking -> walk
                }
            }

            if (baseForm && !foundVerbs.has(`dynamic_${word}`)) {
                foundVerbs.add(`dynamic_${word}`);

                // Try to guess past forms
                let v2Form = baseForm + 'ed';
                let v3Form = baseForm + 'ed';

                // Common irregular patterns
                if (baseForm === 'come') { v2Form = 'came'; v3Form = 'come'; }
                else if (baseForm === 'go') { v2Form = 'went'; v3Form = 'gone'; }
                else if (baseForm === 'run') { v2Form = 'ran'; v3Form = 'run'; }
                else if (baseForm === 'sit') { v2Form = 'sat'; v3Form = 'sat'; }
                else if (baseForm === 'swim') { v2Form = 'swam'; v3Form = 'swum'; }
                else if (baseForm === 'sing') { v2Form = 'sang'; v3Form = 'sung'; }
                else if (baseForm === 'write') { v2Form = 'wrote'; v3Form = 'written'; }
                else if (baseForm.endsWith('y')) {
                    v2Form = baseForm.slice(0, -1) + 'ied';
                    v3Form = v2Form;
                }

                verbs.push({
                    id: `dynamic_${Date.now()}_${Math.random()}`,
                    v1: baseForm,
                    v2: v2Form,
                    v3: v3Form,
                    meaning: `${baseForm} (detected)`,
                    type: v2Form === baseForm + 'ed' ? 'regular' : 'irregular',
                    category: 'verbs',
                    highlighted: true,
                    foundForm: 'V-ing',
                    isDynamic: true,
                    description: `Dynamically detected from continuous form: "${word}"`
                });
                console.log(`Dynamically detected verb from -ing: ${baseForm} from ${word}`);
            }
        }

        // Check for irregular past forms using patterns
        const irregularVerbs = {
            'went': { v1: 'go', v2: 'went', v3: 'gone', meaning: 'pergi' },
            'came': { v1: 'come', v2: 'came', v3: 'come', meaning: 'datang' },
            'saw': { v1: 'see', v2: 'saw', v3: 'seen', meaning: 'melihat' },
            'took': { v1: 'take', v2: 'took', v3: 'taken', meaning: 'mengambil' },
            'gave': { v1: 'give', v2: 'gave', v3: 'given', meaning: 'memberi' },
            'got': { v1: 'get', v2: 'got', v3: 'gotten/got', meaning: 'mendapat' },
            'made': { v1: 'make', v2: 'made', v3: 'made', meaning: 'membuat' },
            'said': { v1: 'say', v2: 'said', v3: 'said', meaning: 'berkata' },
            'knew': { v1: 'know', v2: 'knew', v3: 'known', meaning: 'tahu' },
            'thought': { v1: 'think', v2: 'thought', v3: 'thought', meaning: 'berpikir' },
            'felt': { v1: 'feel', v2: 'felt', v3: 'felt', meaning: 'merasa' },
            'became': { v1: 'become', v2: 'became', v3: 'become', meaning: 'menjadi' },
            'left': { v1: 'leave', v2: 'left', v3: 'left', meaning: 'meninggalkan' },
            'brought': { v1: 'bring', v2: 'brought', v3: 'brought', meaning: 'membawa' },
            'began': { v1: 'begin', v2: 'began', v3: 'begun', meaning: 'memulai' },
            'kept': { v1: 'keep', v2: 'kept', v3: 'kept', meaning: 'menjaga' },
            'held': { v1: 'hold', v2: 'held', v3: 'held', meaning: 'memegang' },
            'wrote': { v1: 'write', v2: 'wrote', v3: 'written', meaning: 'menulis' },
            'stood': { v1: 'stand', v2: 'stood', v3: 'stood', meaning: 'berdiri' },
            'heard': { v1: 'hear', v2: 'heard', v3: 'heard', meaning: 'mendengar' },
            'meant': { v1: 'mean', v2: 'meant', v3: 'meant', meaning: 'berarti' },
            'met': { v1: 'meet', v2: 'met', v3: 'met', meaning: 'bertemu' },
            'ran': { v1: 'run', v2: 'ran', v3: 'run', meaning: 'berlari' },
            'sat': { v1: 'sit', v2: 'sat', v3: 'sat', meaning: 'duduk' },
            'spoke': { v1: 'speak', v2: 'spoke', v3: 'spoken', meaning: 'berbicara' },
            'told': { v1: 'tell', v2: 'told', v3: 'told', meaning: 'memberitahu' },
            'understood': { v1: 'understand', v2: 'understood', v3: 'understood', meaning: 'memahami' },
            'won': { v1: 'win', v2: 'won', v3: 'won', meaning: 'menang' },
            'wore': { v1: 'wear', v2: 'wore', v3: 'worn', meaning: 'memakai' },
            'broke': { v1: 'break', v2: 'broke', v3: 'broken', meaning: 'memecahkan' },
            'chose': { v1: 'choose', v2: 'chose', v3: 'chosen', meaning: 'memilih' },
            'drove': { v1: 'drive', v2: 'drove', v3: 'driven', meaning: 'mengemudi' },
            'fell': { v1: 'fall', v2: 'fell', v3: 'fallen', meaning: 'jatuh' },
            'forgot': { v1: 'forget', v2: 'forgot', v3: 'forgotten', meaning: 'lupa' },
            'grew': { v1: 'grow', v2: 'grew', v3: 'grown', meaning: 'tumbuh' },
            'lost': { v1: 'lose', v2: 'lost', v3: 'lost', meaning: 'kehilangan' },
            'paid': { v1: 'pay', v2: 'paid', v3: 'paid', meaning: 'membayar' },
            'sent': { v1: 'send', v2: 'sent', v3: 'sent', meaning: 'mengirim' },
            'slept': { v1: 'sleep', v2: 'slept', v3: 'slept', meaning: 'tidur' },
            'spent': { v1: 'spend', v2: 'spent', v3: 'spent', meaning: 'menghabiskan' },
            'taught': { v1: 'teach', v2: 'taught', v3: 'taught', meaning: 'mengajar' },
            'woke': { v1: 'wake', v2: 'woke', v3: 'woken', meaning: 'bangun' },
            'bought': { v1: 'buy', v2: 'bought', v3: 'bought', meaning: 'membeli' },
            'caught': { v1: 'catch', v2: 'caught', v3: 'caught', meaning: 'menangkap' },
            'found': { v1: 'find', v2: 'found', v3: 'found', meaning: 'menemukan' },
            'sold': { v1: 'sell', v2: 'sold', v3: 'sold', meaning: 'menjual' }
        };

        if (irregularVerbs[word] && !foundVerbs.has(`dynamic_${word}`)) {
            foundVerbs.add(`dynamic_${word}`);
            const irregVerb = irregularVerbs[word];
            verbs.push({
                id: `dynamic_${Date.now()}_${Math.random()}`,
                v1: irregVerb.v1,
                v2: irregVerb.v2,
                v3: irregVerb.v3,
                meaning: irregVerb.meaning,
                type: 'irregular',
                category: 'verbs',
                highlighted: true,
                foundForm: 'V2',
                isDynamic: true,
                description: `Dynamically detected irregular verb: "${irregVerb.v1}"`
            });
            console.log(`Dynamically detected irregular verb: ${irregVerb.v1} from ${word}`);
        }
    });

    console.log('Total verbs extracted:', verbs.length);
    return verbs;
}

// Fetch and show definition for a word
async function fetchAndShowDefinition(word) {
    const definitionDiv = document.getElementById(`definition-${word}`);
    if (!definitionDiv) return;

    definitionDiv.innerHTML = '<span class="text-blue-500">Loading...</span>';

    try {
        const data = await fetchFromAPI(word);
        if (data && data[0]) {
            const firstMeaning = data[0].meanings[0];
            const definition = firstMeaning?.definitions[0]?.definition || 'No definition available';
            definitionDiv.innerHTML = `<p class="text-gray-600 dark:text-gray-400">${definition}</p>`;
        } else {
            definitionDiv.innerHTML = '<p class="text-gray-500">Definition not found</p>';
        }
    } catch (error) {
        definitionDiv.innerHTML = '<p class="text-red-500">Failed to load definition</p>';
    }
}

// Fetch more verbs from online sources
async function fetchMoreVerbs() {
    try {
        console.log('Fetching more verbs from API...');

        // Check if we have cached verbs
        const cachedVerbs = localStorage.getItem('additionalVerbs');
        if (cachedVerbs) {
            const cached = JSON.parse(cachedVerbs);
            if (cached.timestamp && Date.now() - cached.timestamp < 7 * 24 * 60 * 60 * 1000) {
                console.log('Using cached additional verbs');
                State.additionalVerbs = cached.verbs;
                return cached.verbs;
            }
        }

        // Comprehensive list of common verbs (300+)
        const allVerbs = [
            // A verbs
            'accept', 'achieve', 'act', 'add', 'admire', 'admit', 'adopt', 'advise', 'afford', 'agree',
            'allow', 'announce', 'answer', 'appear', 'apply', 'appreciate', 'approve', 'argue', 'arise', 'arrange',
            'arrive', 'ask', 'assume', 'attach', 'attack', 'attempt', 'attend', 'attract', 'avoid', 'awake',

            // B verbs
            'bake', 'balance', 'ban', 'bang', 'bear', 'beat', 'become', 'beg', 'begin', 'behave',
            'believe', 'belong', 'bend', 'bet', 'bid', 'bind', 'bite', 'blame', 'bleed', 'bless',
            'blow', 'boil', 'borrow', 'bounce', 'bow', 'break', 'breathe', 'breed', 'bring', 'broadcast',
            'build', 'burn', 'burst', 'bury', 'buy',

            // C verbs
            'calculate', 'call', 'cancel', 'care', 'carry', 'cast', 'catch', 'cause', 'celebrate', 'challenge',
            'change', 'charge', 'chase', 'chat', 'check', 'cheer', 'chew', 'choose', 'claim', 'clean',
            'clear', 'climb', 'cling', 'close', 'coach', 'collect', 'combine', 'come', 'comfort', 'command',
            'commit', 'communicate', 'compare', 'compete', 'complain', 'complete', 'concentrate', 'concern', 'conclude', 'conduct',
            'confess', 'confirm', 'confuse', 'connect', 'consider', 'consist', 'contain', 'continue', 'control', 'convince',
            'cook', 'copy', 'correct', 'cost', 'count', 'cover', 'crack', 'crash', 'create', 'creep',
            'criticize', 'cross', 'cry', 'cure', 'curl', 'cut',

            // D verbs
            'damage', 'dance', 'dare', 'deal', 'debate', 'decide', 'declare', 'decorate', 'decrease', 'dedicate',
            'defend', 'define', 'delay', 'deliver', 'demand', 'demonstrate', 'deny', 'depend', 'describe', 'deserve',
            'design', 'desire', 'destroy', 'detect', 'determine', 'develop', 'die', 'differ', 'dig', 'direct',
            'disagree', 'disappear', 'disappoint', 'discover', 'discuss', 'dislike', 'dismiss', 'display', 'disturb', 'dive',
            'divide', 'do', 'doubt', 'drag', 'draw', 'dream', 'dress', 'drink', 'drive', 'drop',
            'drown', 'dry', 'dwell',

            // E verbs
            'earn', 'eat', 'educate', 'elect', 'embarrass', 'employ', 'empty', 'enable', 'encourage', 'end',
            'endure', 'enjoy', 'ensure', 'enter', 'entertain', 'escape', 'establish', 'examine', 'exceed', 'exchange',
            'excite', 'exclude', 'excuse', 'execute', 'exercise', 'exist', 'expand', 'expect', 'explain', 'explode',
            'explore', 'export', 'express', 'extend', 'extract',

            // F verbs
            'face', 'fail', 'fall', 'fancy', 'fasten', 'feed', 'feel', 'fetch', 'fight', 'file',
            'fill', 'film', 'find', 'finish', 'fire', 'fit', 'fix', 'flash', 'flee', 'fling',
            'float', 'flood', 'flow', 'fly', 'focus', 'fold', 'follow', 'forbid', 'force', 'forecast',
            'forget', 'forgive', 'form', 'forsake', 'found', 'frame', 'freeze', 'frighten', 'fry', 'fulfill',

            // G verbs
            'gain', 'gather', 'gaze', 'generate', 'get', 'give', 'glance', 'glow', 'go', 'grab',
            'graduate', 'grant', 'grasp', 'greet', 'grind', 'grip', 'grow', 'guarantee', 'guard', 'guess',
            'guide',

            // H verbs
            'hammer', 'hand', 'handle', 'hang', 'happen', 'harass', 'harm', 'hate', 'have', 'head',
            'heal', 'hear', 'heat', 'help', 'hesitate', 'hide', 'highlight', 'hire', 'hit', 'hold',
            'hope', 'host', 'hug', 'hunt', 'hurry', 'hurt',

            // I verbs
            'identify', 'ignore', 'illustrate', 'imagine', 'imitate', 'immigrate', 'impact', 'implement', 'imply', 'import',
            'impress', 'improve', 'include', 'increase', 'indicate', 'infect', 'influence', 'inform', 'inherit', 'injure',
            'inquire', 'insert', 'insist', 'inspect', 'inspire', 'install', 'instruct', 'insult', 'integrate', 'intend',
            'interest', 'interfere', 'interpret', 'interrupt', 'interview', 'introduce', 'invent', 'invest', 'investigate', 'invite',
            'involve', 'iron', 'irritate', 'isolate',

            // J-K verbs
            'join', 'joke', 'judge', 'jump', 'justify', 'keep', 'kick', 'kill', 'kiss', 'kneel',
            'knit', 'knock', 'know',

            // L verbs
            'label', 'lack', 'land', 'last', 'laugh', 'launch', 'lay', 'lead', 'lean', 'leap',
            'learn', 'leave', 'lend', 'let', 'level', 'license', 'lick', 'lie', 'lift', 'light',
            'like', 'limit', 'link', 'list', 'listen', 'live', 'load', 'loan', 'locate', 'lock',
            'look', 'lose', 'love', 'lower',

            // M verbs
            'maintain', 'make', 'manage', 'manufacture', 'march', 'mark', 'marry', 'match', 'matter', 'mean',
            'measure', 'meet', 'melt', 'memorize', 'mention', 'merge', 'migrate', 'mind', 'mine', 'miss',
            'mistake', 'mix', 'modify', 'monitor', 'motivate', 'mount', 'move', 'multiply', 'murder',

            // N-O verbs
            'nail', 'name', 'navigate', 'need', 'neglect', 'negotiate', 'nod', 'nominate', 'note', 'notice',
            'obey', 'object', 'observe', 'obtain', 'occur', 'offend', 'offer', 'open', 'operate', 'oppose',
            'order', 'organize', 'overcome', 'overtake', 'owe', 'own',

            // P verbs
            'pack', 'paint', 'park', 'participate', 'pass', 'paste', 'pat', 'pause', 'pay', 'peel',
            'perceive', 'perform', 'permit', 'persist', 'persuade', 'phone', 'pick', 'pile', 'pilot', 'pin',
            'place', 'plan', 'plant', 'play', 'please', 'pledge', 'plot', 'plug', 'point', 'polish',
            'pollute', 'pop', 'possess', 'post', 'postpone', 'pour', 'practice', 'praise', 'pray', 'preach',
            'predict', 'prefer', 'prepare', 'present', 'preserve', 'press', 'pretend', 'prevent', 'print', 'proceed',
            'process', 'produce', 'profit', 'program', 'progress', 'prohibit', 'promise', 'promote', 'pronounce', 'propose',
            'protect', 'protest', 'prove', 'provide', 'publish', 'pull', 'pump', 'punch', 'punish', 'purchase',
            'pursue', 'push', 'put',

            // Q-R verbs
            'qualify', 'question', 'quit', 'quote', 'race', 'rain', 'raise', 'reach', 'react', 'read',
            'realize', 'rebuild', 'recall', 'receive', 'recognize', 'recommend', 'record', 'recover', 'recruit', 'reduce',
            'refer', 'reflect', 'reform', 'refuse', 'regard', 'register', 'regret', 'regulate', 'reject', 'relate',
            'relax', 'release', 'relieve', 'rely', 'remain', 'remember', 'remind', 'remove', 'rent', 'repair',
            'repeat', 'replace', 'reply', 'report', 'represent', 'request', 'require', 'rescue', 'research', 'reserve',
            'resist', 'resolve', 'respect', 'respond', 'rest', 'restore', 'restrict', 'result', 'retain', 'retire',
            'retreat', 'return', 'reveal', 'reverse', 'review', 'revise', 'reward', 'rid', 'ride', 'ring',
            'rise', 'risk', 'roast', 'rob', 'rock', 'roll', 'rot', 'rub', 'ruin', 'rule',
            'run', 'rush',

            // S verbs
            'sacrifice', 'sail', 'satisfy', 'save', 'saw', 'say', 'scan', 'scare', 'scatter', 'schedule',
            'scold', 'score', 'scratch', 'scream', 'search', 'seat', 'secure', 'see', 'seek', 'seem',
            'seize', 'select', 'sell', 'send', 'sense', 'separate', 'serve', 'set', 'settle', 'sew',
            'shake', 'shape', 'share', 'shave', 'shed', 'shelter', 'shift', 'shine', 'ship', 'shock',
            'shoot', 'shop', 'shorten', 'shout', 'show', 'shower', 'shrink', 'shut', 'sigh', 'sign',
            'signal', 'simplify', 'sing', 'sink', 'sit', 'skate', 'sketch', 'ski', 'skip', 'slam',
            'slap', 'slay', 'sleep', 'slice', 'slide', 'sling', 'slip', 'slit', 'slow', 'smash',
            'smell', 'smile', 'smoke', 'snap', 'snatch', 'sneeze', 'snore', 'snow', 'soak', 'solve',
            'sort', 'sound', 'sow', 'spare', 'spark', 'speak', 'specify', 'speed', 'spell', 'spend',
            'spill', 'spin', 'spit', 'splash', 'split', 'spoil', 'sponsor', 'spot', 'spray', 'spread',
            'spring', 'sprinkle', 'squeeze', 'stab', 'stack', 'stain', 'stamp', 'stand', 'stare', 'start',
            'starve', 'state', 'stay', 'steal', 'steam', 'steer', 'step', 'stick', 'stimulate', 'sting',
            'stink', 'stir', 'stitch', 'stop', 'store', 'storm', 'strain', 'strengthen', 'stress', 'stretch',
            'stride', 'strike', 'string', 'strip', 'strive', 'stroke', 'struggle', 'study', 'stuff', 'stumble',
            'submit', 'subscribe', 'substitute', 'subtract', 'succeed', 'suck', 'suffer', 'suggest', 'suit', 'summarize',
            'supply', 'support', 'suppose', 'suppress', 'surprise', 'surrender', 'surround', 'survey', 'survive', 'suspect',
            'suspend', 'swallow', 'swear', 'sweat', 'sweep', 'swell', 'swim', 'swing', 'switch', 'symbolize',

            // T verbs
            'tackle', 'take', 'talk', 'tame', 'tap', 'taste', 'tax', 'teach', 'tear', 'tease',
            'telephone', 'tell', 'tempt', 'tend', 'terminate', 'terrify', 'test', 'thank', 'think', 'threaten',
            'throw', 'thrust', 'tick', 'tickle', 'tie', 'tighten', 'tilt', 'time', 'tip', 'tire',
            'toast', 'tolerate', 'torture', 'toss', 'touch', 'tour', 'tow', 'trace', 'track', 'trade',
            'train', 'transfer', 'transform', 'translate', 'transmit', 'transport', 'trap', 'travel', 'treat', 'tremble',
            'trick', 'trigger', 'trim', 'trip', 'triumph', 'trouble', 'trust', 'try', 'tug', 'tumble',
            'turn', 'twist', 'type',

            // U-V verbs
            'undergo', 'understand', 'undertake', 'undo', 'undress', 'unfold', 'unite', 'unlock', 'unpack', 'update',
            'upgrade', 'upload', 'upset', 'urge', 'use', 'utilize', 'vacuum', 'value', 'vanish', 'vary',
            'verify', 'view', 'violate', 'visit', 'voice', 'volunteer', 'vote', 'vow',

            // W-Z verbs
            'wade', 'wait', 'wake', 'walk', 'wander', 'want', 'warm', 'warn', 'wash', 'waste',
            'watch', 'water', 'wave', 'weaken', 'wear', 'weave', 'wed', 'weep', 'weigh', 'welcome',
            'wet', 'whip', 'whisper', 'whistle', 'win', 'wind', 'wink', 'wipe', 'wish', 'withdraw',
            'withstand', 'witness', 'wonder', 'work', 'worry', 'worship', 'wrap', 'wreck', 'wrestle', 'wring',
            'write', 'yawn', 'yell', 'yield', 'zip', 'zoom'
        ];

        const additionalVerbs = [];
        let verbId = 500; // Start from 500 to avoid conflicts

        // Process all verbs locally without API calls
        const maxVerbs = allVerbs.length; // Process all verbs
        const verbsToProcess = allVerbs;

        console.log(`Generating ${verbsToProcess.length} verbs locally...`);

        // Process verbs locally without API calls
        verbsToProcess.forEach((verb, index) => {
            try {
                // Generate verb forms locally
                const v2 = getV2Form(verb);
                const v3 = getV3Form(verb);
                const meaning = getVerbMeaning(verb);

                // Only add if we have valid forms
                if (v2 && v3 && meaning) {
                    additionalVerbs.push({
                        id: verbId++,
                        v1: verb,
                        v2: v2,
                        v3: v3,
                        meaning: meaning,
                        category: 'verbs',
                        type: isIrregular(verb) ? 'irregular' : 'regular',
                        source: 'generated'
                    });
                }

                // Log progress every 100 verbs
                if ((index + 1) % 100 === 0) {
                    console.log(`Processed ${index + 1} of ${verbsToProcess.length} verbs`);
                }
            } catch (err) {
                console.log(`Skipping verb: ${verb}`, err);
            }
        });

        // Track processed verbs to avoid duplicates
        const processedVerbs = new Set(verbsToProcess);

        // Add hardcoded irregular forms for common verbs
        const irregularForms = {
            'arise': { v2: 'arose', v3: 'arisen', meaning: 'muncul/timbul' },
            'awake': { v2: 'awoke', v3: 'awoken', meaning: 'bangun/sadar' },
            'bear': { v2: 'bore', v3: 'born/borne', meaning: 'menanggung/melahirkan' },
            'beat': { v2: 'beat', v3: 'beaten', meaning: 'memukul/mengalahkan' },
            'bend': { v2: 'bent', v3: 'bent', meaning: 'membengkokkan' },
            'bet': { v2: 'bet', v3: 'bet', meaning: 'bertaruh' },
            'bid': { v2: 'bid', v3: 'bid', meaning: 'menawar' },
            'bind': { v2: 'bound', v3: 'bound', meaning: 'mengikat' },
            'bleed': { v2: 'bled', v3: 'bled', meaning: 'berdarah' },
            'breed': { v2: 'bred', v3: 'bred', meaning: 'berkembang biak' },
            'broadcast': { v2: 'broadcast', v3: 'broadcast', meaning: 'menyiarkan' },
            'burst': { v2: 'burst', v3: 'burst', meaning: 'meledak' },
            'cast': { v2: 'cast', v3: 'cast', meaning: 'melempar' },
            'cling': { v2: 'clung', v3: 'clung', meaning: 'melekat' },
            'creep': { v2: 'crept', v3: 'crept', meaning: 'merayap' },
            'deal': { v2: 'dealt', v3: 'dealt', meaning: 'berurusan' },
            'dive': { v2: 'dove/dived', v3: 'dived', meaning: 'menyelam' },
            'dwell': { v2: 'dwelt', v3: 'dwelt', meaning: 'tinggal' },
            'flee': { v2: 'fled', v3: 'fled', meaning: 'melarikan diri' },
            'fling': { v2: 'flung', v3: 'flung', meaning: 'melemparkan' },
            'forbid': { v2: 'forbade', v3: 'forbidden', meaning: 'melarang' },
            'forecast': { v2: 'forecast', v3: 'forecast', meaning: 'meramalkan' },
            'forgive': { v2: 'forgave', v3: 'forgiven', meaning: 'memaafkan' },
            'forsake': { v2: 'forsook', v3: 'forsaken', meaning: 'meninggalkan' },
            'grind': { v2: 'ground', v3: 'ground', meaning: 'menggiling' },
            'kneel': { v2: 'knelt', v3: 'knelt', meaning: 'berlutut' },
            'lay': { v2: 'laid', v3: 'laid', meaning: 'meletakkan' },
            'leap': { v2: 'leapt/leaped', v3: 'leapt/leaped', meaning: 'melompat' },
            'lend': { v2: 'lent', v3: 'lent', meaning: 'meminjamkan' },
            'mistake': { v2: 'mistook', v3: 'mistaken', meaning: 'salah paham' },
            'overcome': { v2: 'overcame', v3: 'overcome', meaning: 'mengatasi' },
            'overtake': { v2: 'overtook', v3: 'overtaken', meaning: 'menyalip' },
            'quit': { v2: 'quit', v3: 'quit', meaning: 'berhenti' },
            'rid': { v2: 'rid', v3: 'rid', meaning: 'menyingkirkan' },
            'saw': { v2: 'sawed', v3: 'sawn/sawed', meaning: 'menggergaji' },
            'sew': { v2: 'sewed', v3: 'sewn/sewed', meaning: 'menjahit' },
            'shed': { v2: 'shed', v3: 'shed', meaning: 'menumpahkan' },
            'shine': { v2: 'shone', v3: 'shone', meaning: 'bersinar' },
            'shrink': { v2: 'shrank', v3: 'shrunk', meaning: 'menyusut' },
            'shut': { v2: 'shut', v3: 'shut', meaning: 'menutup' },
            'slay': { v2: 'slew', v3: 'slain', meaning: 'membunuh' },
            'slide': { v2: 'slid', v3: 'slid', meaning: 'meluncur' },
            'sling': { v2: 'slung', v3: 'slung', meaning: 'melempar dengan selempang' },
            'slit': { v2: 'slit', v3: 'slit', meaning: 'membelah' },
            'sow': { v2: 'sowed', v3: 'sown/sowed', meaning: 'menabur' },
            'speed': { v2: 'sped', v3: 'sped', meaning: 'mempercepat' },
            'spell': { v2: 'spelt/spelled', v3: 'spelt/spelled', meaning: 'mengeja' },
            'spill': { v2: 'spilt/spilled', v3: 'spilt/spilled', meaning: 'menumpahkan' },
            'spin': { v2: 'spun', v3: 'spun', meaning: 'berputar' },
            'spit': { v2: 'spat', v3: 'spat', meaning: 'meludah' },
            'split': { v2: 'split', v3: 'split', meaning: 'membelah' },
            'spoil': { v2: 'spoilt/spoiled', v3: 'spoilt/spoiled', meaning: 'merusak' },
            'spring': { v2: 'sprang', v3: 'sprung', meaning: 'melompat' },
            'sting': { v2: 'stung', v3: 'stung', meaning: 'menyengat' },
            'stink': { v2: 'stank', v3: 'stunk', meaning: 'berbau busuk' },
            'stride': { v2: 'strode', v3: 'stridden', meaning: 'melangkah' },
            'string': { v2: 'strung', v3: 'strung', meaning: 'mengikat dengan tali' },
            'strive': { v2: 'strove', v3: 'striven', meaning: 'berusaha keras' },
            'swear': { v2: 'swore', v3: 'sworn', meaning: 'bersumpah' },
            'sweep': { v2: 'swept', v3: 'swept', meaning: 'menyapu' },
            'swell': { v2: 'swelled', v3: 'swollen/swelled', meaning: 'membengkak' },
            'thrust': { v2: 'thrust', v3: 'thrust', meaning: 'mendorong' },
            'undergo': { v2: 'underwent', v3: 'undergone', meaning: 'menjalani' },
            'undertake': { v2: 'undertook', v3: 'undertaken', meaning: 'melakukan' },
            'upset': { v2: 'upset', v3: 'upset', meaning: 'mengganggu' },
            'weave': { v2: 'wove', v3: 'woven', meaning: 'menenun' },
            'weep': { v2: 'wept', v3: 'wept', meaning: 'menangis' },
            'withdraw': { v2: 'withdrew', v3: 'withdrawn', meaning: 'menarik' },
            'withstand': { v2: 'withstood', v3: 'withstood', meaning: 'menahan' },
            'wring': { v2: 'wrung', v3: 'wrung', meaning: 'memeras' }
        };

        // Create additional verbs with correct forms (skip duplicates)
        Object.keys(irregularForms).forEach(v1 => {
            if (!processedVerbs.has(v1)) {
                const forms = irregularForms[v1];
                additionalVerbs.push({
                    id: verbId++,
                    v1: v1,
                    v2: forms.v2,
                    v3: forms.v3,
                    meaning: forms.meaning,
                    category: 'verbs',
                    type: 'irregular',
                    source: 'additional'
                });
            }
        });

        // Cache the results
        localStorage.setItem('additionalVerbs', JSON.stringify({
            timestamp: Date.now(),
            verbs: additionalVerbs
        }));

        State.additionalVerbs = additionalVerbs;
        console.log(`Successfully loaded ${additionalVerbs.length} additional verbs (${verbsToProcess.length} generated + ${Object.keys(irregularForms).length} irregular)`);
        return additionalVerbs;

    } catch (error) {
        console.error('Error fetching additional verbs:', error);
        return [];
    }
}

// Helper function to get V2 form of a verb
function getV2Form(verb) {
    // Irregular verbs mapping
    const irregularV2 = {
        'go': 'went', 'come': 'came', 'see': 'saw', 'take': 'took', 'give': 'gave',
        'get': 'got', 'make': 'made', 'know': 'knew', 'think': 'thought', 'say': 'said',
        'find': 'found', 'tell': 'told', 'become': 'became', 'leave': 'left', 'feel': 'felt',
        'bring': 'brought', 'begin': 'began', 'keep': 'kept', 'hold': 'held', 'write': 'wrote',
        'stand': 'stood', 'hear': 'heard', 'let': 'let', 'mean': 'meant', 'set': 'set',
        'meet': 'met', 'run': 'ran', 'pay': 'paid', 'sit': 'sat', 'speak': 'spoke',
        'lie': 'lay', 'lead': 'led', 'read': 'read', 'grow': 'grew', 'lose': 'lost',
        'fall': 'fell', 'send': 'sent', 'build': 'built', 'understand': 'understood', 'draw': 'drew',
        'break': 'broke', 'spend': 'spent', 'cut': 'cut', 'rise': 'rose', 'drive': 'drove',
        'buy': 'bought', 'wear': 'wore', 'choose': 'chose', 'seek': 'sought', 'throw': 'threw',
        'catch': 'caught', 'deal': 'dealt', 'win': 'won', 'hang': 'hung', 'sell': 'sold',
        'shoot': 'shot', 'drink': 'drank', 'sing': 'sang', 'swim': 'swam', 'ring': 'rang',
        'bear': 'bore', 'beat': 'beat', 'bend': 'bent', 'bet': 'bet', 'bid': 'bid',
        'bind': 'bound', 'bite': 'bit', 'bleed': 'bled', 'blow': 'blew', 'breed': 'bred',
        'burn': 'burnt/burned', 'burst': 'burst', 'cast': 'cast', 'cost': 'cost', 'creep': 'crept',
        'dig': 'dug', 'dive': 'dove/dived', 'dream': 'dreamt/dreamed', 'feed': 'fed', 'fight': 'fought',
        'flee': 'fled', 'fling': 'flung', 'fly': 'flew', 'forbid': 'forbade', 'forget': 'forgot',
        'forgive': 'forgave', 'freeze': 'froze', 'grind': 'ground', 'hide': 'hid', 'hit': 'hit',
        'hurt': 'hurt', 'kneel': 'knelt', 'lay': 'laid', 'leap': 'leapt/leaped', 'lend': 'lent',
        'light': 'lit', 'put': 'put', 'quit': 'quit', 'ride': 'rode', 'saw': 'sawed',
        'shake': 'shook', 'shine': 'shone', 'show': 'showed', 'shrink': 'shrank', 'shut': 'shut',
        'sink': 'sank', 'sleep': 'slept', 'slide': 'slid', 'sling': 'slung', 'slit': 'slit',
        'smell': 'smelt/smelled', 'sow': 'sowed', 'speed': 'sped', 'spell': 'spelt/spelled', 'spill': 'spilt/spilled',
        'spin': 'spun', 'spit': 'spat', 'split': 'split', 'spoil': 'spoilt/spoiled', 'spread': 'spread',
        'spring': 'sprang', 'steal': 'stole', 'stick': 'stuck', 'sting': 'stung', 'stink': 'stank',
        'stride': 'strode', 'strike': 'struck', 'string': 'strung', 'strive': 'strove', 'swear': 'swore',
        'sweep': 'swept', 'swell': 'swelled', 'swing': 'swung', 'teach': 'taught', 'tear': 'tore',
        'thrust': 'thrust', 'tread': 'trod', 'wake': 'woke', 'weave': 'wove', 'weep': 'wept',
        'wind': 'wound', 'wring': 'wrung'
    };

    if (irregularV2[verb]) {
        return irregularV2[verb];
    }

    // Regular verb rules
    if (verb.endsWith('e')) {
        return verb + 'd';
    } else if (verb.endsWith('y') && !/[aeiou]y$/.test(verb)) {
        return verb.slice(0, -1) + 'ied';
    } else if (/[^aeiou][aeiou][^aeiou]$/.test(verb) && verb.length > 2) {
        // CVC pattern - double the final consonant
        return verb + verb[verb.length - 1] + 'ed';
    } else {
        return verb + 'ed';
    }
}

// Helper function to get verb meaning locally
function getVerbMeaning(verb) {
    // Use the verbMeaningsID from verb-meanings.js if available
    if (typeof verbMeaningsID !== 'undefined' && verbMeaningsID[verb]) {
        return verbMeaningsID[verb];
    }

    // Fallback to verb itself if not found
    return verb;
}

// Old function kept for reference
function getVerbMeaningOld(verb) {
    const meanings = {
        'accept': 'menerima',
        'achieve': 'mencapai/meraih',
        'act': 'bertindak/berperan',
        'add': 'menambahkan',
        'admire': 'mengagumi',
        'admit': 'mengakui',
        'adopt': 'mengadopsi/mengambil',
        'advise': 'menasihati',
        'afford': 'mampu membeli',
        'agree': 'setuju',
        'allow': 'mengizinkan',
        'announce': 'mengumumkan',
        'answer': 'menjawab',
        'appear': 'muncul/tampak',
        'apply': 'menerapkan/melamar',
        'appreciate': 'menghargai',
        'approve': 'menyetujui',
        'argue': 'berdebat/berargumen',
        'arrange': 'mengatur/menyusun',
        'arrive': 'tiba/sampai',
        'ask': 'bertanya/meminta',
        'assume': 'mengasumsikan',
        'attach': 'melampirkan/menempel',
        'attack': 'menyerang',
        'attempt': 'mencoba/berusaha',
        'attend': 'menghadiri',
        'attract': 'menarik perhatian',
        'avoid': 'menghindari',
        'bake': 'memanggang',
        'balance': 'menyeimbangkan',
        'ban': 'melarang',
        'beat': 'memukul/mengalahkan',
        'become': 'menjadi',
        'beg': 'meminta-minta/memohon',
        'begin': 'mulai',
        'behave': 'berperilaku',
        'believe': 'percaya',
        'belong': 'milik/termasuk',
        'bend': 'membengkokkan',
        'bet': 'bertaruh',
        'bind': 'mengikat',
        'bite': 'menggigit',
        'blame': 'menyalahkan',
        'blow': 'meniup',
        'boil': 'merebus',
        'borrow': 'meminjam',
        'bounce': 'memantul',
        'break': 'memecahkan/merusak',
        'breathe': 'bernapas',
        'bring': 'membawa',
        'build': 'membangun',
        'burn': 'membakar',
        'buy': 'membeli',
        'calculate': 'menghitung',
        'call': 'memanggil',
        'cancel': 'membatalkan',
        'care': 'peduli',
        'carry': 'membawa',
        'catch': 'menangkap',
        'cause': 'menyebabkan',
        'celebrate': 'merayakan',
        'challenge': 'menantang',
        'change': 'mengubah',
        'charge': 'menagih/mengisi daya',
        'chase': 'mengejar',
        'check': 'memeriksa',
        'choose': 'memilih',
        'claim': 'mengklaim',
        'clean': 'membersihkan',
        'clear': 'membersihkan/jelas',
        'climb': 'memanjat',
        'close': 'menutup',
        'collect': 'mengumpulkan',
        'combine': 'menggabungkan',
        'come': 'datang',
        'comfort': 'menghibur',
        'command': 'memerintah',
        'commit': 'berkomitmen',
        'communicate': 'berkomunikasi',
        'compare': 'membandingkan',
        'compete': 'bersaing',
        'complain': 'mengeluh',
        'complete': 'menyelesaikan',
        'concentrate': 'berkonsentrasi',
        'concern': 'memprihatinkan',
        'conclude': 'menyimpulkan',
        'conduct': 'melakukan',
        'confess': 'mengaku',
        'confirm': 'mengkonfirmasi',
        'connect': 'menghubungkan',
        'consider': 'mempertimbangkan',
        'consist': 'terdiri dari',
        'contain': 'mengandung',
        'continue': 'melanjutkan',
        'control': 'mengendalikan',
        'convince': 'meyakinkan',
        'cook': 'memasak',
        'copy': 'menyalin',
        'correct': 'memperbaiki',
        'cost': 'berharga',
        'count': 'menghitung',
        'cover': 'menutupi',
        'create': 'menciptakan',
        'criticize': 'mengkritik',
        'cry': 'menangis',
        'cut': 'memotong',
        'damage': 'merusak',
        'dance': 'menari',
        'dare': 'berani',
        'deal': 'berurusan',
        'debate': 'berdebat',
        'decide': 'memutuskan',
        'declare': 'menyatakan',
        'decorate': 'menghias',
        'decrease': 'mengurangi',
        'defend': 'membela',
        'define': 'mendefinisikan',
        'delay': 'menunda',
        'deliver': 'mengirim',
        'demand': 'menuntut',
        'demonstrate': 'mendemonstrasikan',
        'deny': 'menyangkal',
        'depend': 'bergantung',
        'describe': 'menggambarkan',
        'deserve': 'pantas mendapat',
        'design': 'merancang',
        'desire': 'menginginkan',
        'destroy': 'menghancurkan',
        'detect': 'mendeteksi',
        'determine': 'menentukan',
        'develop': 'mengembangkan',
        'die': 'mati',
        'differ': 'berbeda',
        'dig': 'menggali',
        'direct': 'mengarahkan',
        'disagree': 'tidak setuju',
        'disappear': 'menghilang',
        'disappoint': 'mengecewakan',
        'discover': 'menemukan',
        'discuss': 'mendiskusikan',
        'dislike': 'tidak suka',
        'display': 'menampilkan',
        'disturb': 'mengganggu',
        'divide': 'membagi',
        'do': 'melakukan',
        'doubt': 'meragukan',
        'drag': 'menyeret',
        'draw': 'menggambar',
        'dream': 'bermimpi',
        'dress': 'berpakaian',
        'drink': 'minum',
        'drive': 'mengemudi',
        'drop': 'menjatuhkan',
        'dry': 'mengeringkan',
        'earn': 'mendapatkan',
        'eat': 'makan',
        'educate': 'mendidik',
        'elect': 'memilih',
        'embarrass': 'mempermalukan',
        'employ': 'mempekerjakan',
        'enable': 'memungkinkan',
        'encourage': 'mendorong',
        'end': 'mengakhiri',
        'enjoy': 'menikmati',
        'ensure': 'memastikan',
        'enter': 'masuk',
        'entertain': 'menghibur',
        'escape': 'melarikan diri',
        'establish': 'mendirikan',
        'examine': 'memeriksa',
        'exceed': 'melebihi',
        'exchange': 'menukar',
        'excite': 'menggairahkan',
        'excuse': 'memaafkan',
        'exercise': 'berolahraga',
        'exist': 'ada',
        'expand': 'memperluas',
        'expect': 'mengharapkan',
        'explain': 'menjelaskan',
        'explode': 'meledak',
        'explore': 'menjelajah',
        'express': 'mengungkapkan',
        'extend': 'memperpanjang',
        'face': 'to confront',
        'fail': 'to not succeed',
        'fall': 'to drop down',
        'fear': 'to be afraid of',
        'feed': 'to give food',
        'feel': 'to perceive by touch',
        'fight': 'to struggle against',
        'fill': 'to make full',
        'find': 'to discover',
        'finish': 'to complete',
        'fire': 'to dismiss or shoot',
        'fit': 'to be right size',
        'fix': 'to repair',
        'fly': 'to move through air',
        'focus': 'to concentrate',
        'follow': 'to go after',
        'forbid': 'to prohibit',
        'force': 'to compel',
        'forget': 'to fail to remember',
        'forgive': 'to pardon',
        'form': 'to shape',
        'found': 'to establish',
        'freeze': 'to turn to ice',
        'frighten': 'to scare',
        'gain': 'to obtain',
        'gather': 'to collect',
        'generate': 'to produce',
        'get': 'to obtain',
        'give': 'to provide',
        'go': 'to move or travel',
        'govern': 'to rule',
        'grab': 'to seize quickly',
        'graduate': 'to complete studies',
        'grant': 'to give or allow',
        'greet': 'to welcome',
        'grow': 'to increase in size',
        'guarantee': 'to promise',
        'guard': 'to protect',
        'guess': 'to estimate',
        'guide': 'to direct',
        'handle': 'to manage',
        'hang': 'to suspend',
        'happen': 'to occur',
        'harm': 'to hurt',
        'hate': 'to dislike intensely',
        'have': 'to possess',
        'hear': 'to perceive sound',
        'heat': 'to make warm',
        'help': 'to assist',
        'hide': 'to conceal',
        'hire': 'to employ',
        'hit': 'to strike',
        'hold': 'to grasp',
        'hope': 'to wish for',
        'host': 'to entertain guests',
        'hunt': 'to search for',
        'hurry': 'to rush',
        'hurt': 'to cause pain',
        'identify': 'to recognize',
        'ignore': 'to pay no attention',
        'illustrate': 'to explain with examples',
        'imagine': 'to picture mentally',
        'imitate': 'to copy',
        'implement': 'to put into action',
        'imply': 'to suggest',
        'import': 'to bring in',
        'impress': 'to affect strongly',
        'improve': 'to make better',
        'include': 'to contain',
        'increase': 'to make greater',
        'indicate': 'to point out',
        'influence': 'to affect',
        'inform': 'to tell',
        'inherit': 'to receive from ancestor',
        'injure': 'to harm',
        'inquire': 'to ask about',
        'insert': 'to put in',
        'insist': 'to demand firmly',
        'inspect': 'to examine',
        'inspire': 'to motivate',
        'install': 'to set up',
        'intend': 'to plan',
        'interest': 'to engage attention',
        'interfere': 'to get in the way',
        'interpret': 'to explain meaning',
        'interrupt': 'to break in',
        'interview': 'to question formally',
        'introduce': 'to present',
        'invent': 'to create new',
        'invest': 'to put money into',
        'investigate': 'to examine',
        'invite': 'to ask to come',
        'involve': 'to include',
        'iron': 'to press clothes',
        'irritate': 'to annoy',
        'isolate': 'to separate',
        'join': 'to connect',
        'joke': 'to jest',
        'judge': 'to form opinion',
        'jump': 'to leap',
        'justify': 'to show to be right',
        'keep': 'to retain',
        'kick': 'to strike with foot',
        'kill': 'to cause death',
        'kiss': 'to touch with lips',
        'knock': 'to strike',
        'know': 'to be aware of',
        'label': 'to attach tag',
        'lack': 'to be without',
        'land': 'to arrive on ground',
        'last': 'to endure',
        'laugh': 'to express mirth',
        'launch': 'to start',
        'lay': 'to put down',
        'lead': 'to guide',
        'lean': 'to incline',
        'learn': 'to gain knowledge',
        'leave': 'to depart',
        'lend': 'to loan',
        'let': 'to allow',
        'lie': 'to recline',
        'lift': 'to raise up',
        'light': 'to illuminate',
        'like': 'to enjoy',
        'limit': 'to restrict',
        'link': 'to connect',
        'list': 'to itemize',
        'listen': 'to hear attentively',
        'live': 'to exist',
        'load': 'to put cargo on',
        'locate': 'to find position',
        'lock': 'to secure',
        'look': 'to see',
        'lose': 'to misplace',
        'love': 'to feel affection',
        'lower': 'to move down',
        'maintain': 'to keep up',
        'make': 'to create',
        'manage': 'to control',
        'manufacture': 'to produce',
        'mark': 'to indicate',
        'marry': 'to wed',
        'match': 'to pair',
        'matter': 'to be important',
        'mean': 'to intend',
        'measure': 'to find size',
        'meet': 'to encounter',
        'melt': 'to liquefy',
        'mention': 'to refer to',
        'merge': 'to combine',
        'mind': 'to object to',
        'miss': 'to fail to hit',
        'mix': 'to blend',
        'modify': 'to change',
        'monitor': 'to watch',
        'motivate': 'to inspire',
        'mount': 'to climb up',
        'move': 'to change position',
        'multiply': 'to increase',
        'murder': 'to kill unlawfully',
        'name': 'to identify',
        'navigate': 'to find way',
        'need': 'to require',
        'negotiate': 'to bargain',
        'note': 'to observe',
        'notice': 'to become aware',
        'notify': 'to inform',
        'obey': 'to follow orders',
        'object': 'to protest',
        'observe': 'to watch',
        'obtain': 'to get',
        'occupy': 'to take up space',
        'occur': 'to happen',
        'offer': 'to present',
        'open': 'to make accessible',
        'operate': 'to run',
        'oppose': 'to resist',
        'order': 'to command',
        'organize': 'to arrange',
        'originate': 'to begin',
        'overcome': 'to defeat',
        'owe': 'to be in debt',
        'own': 'to possess',
        'pack': 'to put in container',
        'paint': 'to apply color',
        'park': 'to leave vehicle',
        'participate': 'to take part',
        'pass': 'to go by',
        'pay': 'to give money',
        'perform': 'to do',
        'permit': 'to allow',
        'persuade': 'to convince',
        'phone': 'to call',
        'pick': 'to choose',
        'place': 'to put',
        'plan': 'to arrange',
        'plant': 'to put in ground',
        'play': 'to engage in game',
        'please': 'to make happy',
        'point': 'to indicate',
        'polish': 'to make shiny',
        'possess': 'to own',
        'post': 'to mail',
        'postpone': 'to delay',
        'pour': 'to flow out',
        'practice': 'to rehearse',
        'praise': 'to compliment',
        'pray': 'to worship',
        'predict': 'to forecast',
        'prefer': 'to like better',
        'prepare': 'to make ready',
        'present': 'to give',
        'preserve': 'to maintain',
        'press': 'to push',
        'pretend': 'to feign',
        'prevent': 'to stop',
        'print': 'to produce text',
        'process': 'to handle',
        'produce': 'to make',
        'progress': 'to advance',
        'promise': 'to vow',
        'promote': 'to advance',
        'pronounce': 'to say',
        'protect': 'to guard',
        'protest': 'to object',
        'prove': 'to demonstrate',
        'provide': 'to supply',
        'publish': 'to issue',
        'pull': 'to draw toward',
        'punish': 'to penalize',
        'purchase': 'to buy',
        'pursue': 'to chase',
        'push': 'to press',
        'put': 'to place',
        'qualify': 'to meet requirements',
        'question': 'to ask',
        'quit': 'to stop',
        'quote': 'to repeat words',
        'race': 'to compete in speed',
        'rain': 'to precipitate',
        'raise': 'to lift up',
        'reach': 'to arrive at',
        'react': 'to respond',
        'read': 'to comprehend text',
        'realize': 'to understand',
        'receive': 'to get',
        'recognize': 'to identify',
        'recommend': 'to suggest',
        'record': 'to document',
        'recover': 'to get back',
        'reduce': 'to decrease',
        'refer': 'to mention',
        'reflect': 'to think about',
        'refuse': 'to decline',
        'regard': 'to consider',
        'register': 'to enroll',
        'regret': 'to feel sorry',
        'reject': 'to refuse',
        'relate': 'to connect',
        'relax': 'to rest',
        'release': 'to let go',
        'rely': 'to depend on',
        'remain': 'to stay',
        'remember': 'to recall',
        'remind': 'to cause to remember',
        'remove': 'to take away',
        'rent': 'to lease',
        'repair': 'to fix',
        'repeat': 'to do again',
        'replace': 'to substitute',
        'reply': 'to answer',
        'report': 'to inform',
        'represent': 'to stand for',
        'request': 'to ask for',
        'require': 'to need',
        'rescue': 'to save',
        'research': 'to investigate',
        'resemble': 'to look like',
        'reserve': 'to book',
        'resist': 'to oppose',
        'resolve': 'to solve',
        'respect': 'to honor',
        'respond': 'to answer',
        'rest': 'to relax',
        'restore': 'to bring back',
        'restrict': 'to limit',
        'result': 'to happen because',
        'retain': 'to keep',
        'retire': 'to stop working',
        'return': 'to come back',
        'reveal': 'to show',
        'reverse': 'to turn backward',
        'review': 'to examine',
        'revise': 'to change',
        'reward': 'to give prize',
        'ride': 'to travel on',
        'ring': 'to sound bell',
        'rise': 'to go up',
        'risk': 'to endanger',
        'roll': 'to turn over',
        'rotate': 'to turn around',
        'rub': 'to apply pressure',
        'ruin': 'to destroy',
        'rule': 'to govern',
        'run': 'to move fast',
        'rush': 'to hurry',
        'sail': 'to travel by boat',
        'satisfy': 'to please',
        'save': 'to keep safe',
        'say': 'to speak',
        'scare': 'to frighten',
        'schedule': 'to plan time',
        'score': 'to gain points',
        'scratch': 'to scrape',
        'scream': 'to yell',
        'search': 'to look for',
        'secure': 'to make safe',
        'see': 'to perceive with eyes',
        'seek': 'to look for',
        'seem': 'to appear',
        'select': 'to choose',
        'sell': 'to exchange for money',
        'send': 'to dispatch',
        'sense': 'to feel',
        'separate': 'to divide',
        'serve': 'to help',
        'set': 'to put',
        'settle': 'to resolve',
        'shake': 'to vibrate',
        'shape': 'to form',
        'share': 'to divide',
        'shave': 'to cut hair',
        'shine': 'to glow',
        'shoot': 'to fire',
        'shop': 'to buy things',
        'shout': 'to yell',
        'show': 'to display',
        'shrink': 'to become smaller',
        'shut': 'to close',
        'sign': 'to write name',
        'signal': 'to indicate',
        'simplify': 'to make easier',
        'sing': 'to vocalize music',
        'sink': 'to go down',
        'sit': 'to be seated',
        'skip': 'to jump over',
        'sleep': 'to rest',
        'slide': 'to glide',
        'slip': 'to lose footing',
        'smell': 'to perceive odor',
        'smile': 'to show happiness',
        'smoke': 'to emit smoke',
        'solve': 'to find answer',
        'sort': 'to arrange',
        'sound': 'to make noise',
        'speak': 'to talk',
        'specify': 'to state exactly',
        'speed': 'to go fast',
        'spell': 'to write letters',
        'spend': 'to use money',
        'spill': 'to overflow',
        'spin': 'to rotate',
        'split': 'to divide',
        'spoil': 'to ruin',
        'spread': 'to extend',
        'squeeze': 'to compress',
        'stand': 'to be upright',
        'start': 'to begin',
        'state': 'to declare',
        'stay': 'to remain',
        'steal': 'to take illegally',
        'step': 'to walk',
        'stick': 'to adhere',
        'stimulate': 'to excite',
        'stop': 'to cease',
        'store': 'to keep',
        'strengthen': 'to make stronger',
        'stress': 'to emphasize',
        'stretch': 'to extend',
        'strike': 'to hit',
        'strive': 'to try hard',
        'struggle': 'to fight',
        'study': 'to learn',
        'submit': 'to yield',
        'substitute': 'to replace',
        'succeed': 'to accomplish',
        'suffer': 'to experience pain',
        'suggest': 'to propose',
        'suit': 'to be appropriate',
        'summarize': 'to give main points',
        'supply': 'to provide',
        'support': 'to hold up',
        'suppose': 'to assume',
        'surprise': 'to astonish',
        'surrender': 'to give up',
        'surround': 'to encircle',
        'survive': 'to remain alive',
        'suspect': 'to distrust',
        'swallow': 'to gulp down',
        'swear': 'to vow',
        'sweep': 'to clean with broom',
        'swim': 'to move in water',
        'swing': 'to move back and forth',
        'switch': 'to change',
        'symbolize': 'to represent',
        'take': 'to grasp',
        'talk': 'to speak',
        'tap': 'to strike lightly',
        'taste': 'to sample flavor',
        'teach': 'to instruct',
        'tear': 'to rip',
        'telephone': 'to call',
        'tell': 'to inform',
        'tempt': 'to entice',
        'tend': 'to care for',
        'test': 'to examine',
        'thank': 'to express gratitude',
        'think': 'to use mind',
        'threaten': 'to menace',
        'throw': 'to toss',
        'tie': 'to fasten',
        'tighten': 'to make tight',
        'tilt': 'to lean',
        'time': 'to measure duration',
        'tip': 'to overturn',
        'tire': 'to exhaust',
        'tolerate': 'to endure',
        'touch': 'to feel',
        'tour': 'to travel around',
        'trace': 'to follow',
        'track': 'to follow trail',
        'trade': 'to exchange',
        'train': 'to teach',
        'transfer': 'to move',
        'transform': 'to change form',
        'translate': 'to convert language',
        'transmit': 'to send',
        'transport': 'to carry',
        'trap': 'to catch',
        'travel': 'to journey',
        'treat': 'to handle',
        'tremble': 'to shake',
        'trick': 'to deceive',
        'trigger': 'to cause',
        'trim': 'to cut',
        'trip': 'to stumble',
        'trouble': 'to disturb',
        'trust': 'to believe in',
        'try': 'to attempt',
        'turn': 'to rotate',
        'twist': 'to wind',
        'type': 'to write with keyboard',
        'understand': 'to comprehend',
        'undertake': 'to begin',
        'undo': 'to reverse',
        'unfold': 'to open out',
        'unite': 'to join',
        'unlock': 'to open lock',
        'update': 'to modernize',
        'upgrade': 'to improve',
        'upload': 'to transfer up',
        'upset': 'to disturb',
        'urge': 'to encourage strongly',
        'use': 'to employ',
        'utilize': 'to make use of',
        'validate': 'to confirm',
        'value': 'to regard highly',
        'vanish': 'to disappear',
        'vary': 'to differ',
        'verify': 'to confirm',
        'view': 'to look at',
        'violate': 'to break rule',
        'visit': 'to go see',
        'visualize': 'to imagine',
        'voice': 'to express',
        'volunteer': 'to offer freely',
        'vote': 'to cast ballot',
        'wait': 'to stay',
        'wake': 'to stop sleeping',
        'walk': 'to move on foot',
        'wander': 'to roam',
        'want': 'to desire',
        'warm': 'to heat',
        'warn': 'to alert',
        'wash': 'to clean',
        'waste': 'to squander',
        'watch': 'to observe',
        'water': 'to irrigate',
        'wave': 'to motion',
        'weaken': 'to make weak',
        'wear': 'to have on',
        'weigh': 'to measure weight',
        'welcome': 'to greet',
        'whisper': 'to speak softly',
        'win': 'to succeed',
        'wind': 'to coil',
        'wipe': 'to clean',
        'wish': 'to desire',
        'withdraw': 'to remove',
        'witness': 'to see',
        'wonder': 'to think about',
        'work': 'to labor',
        'worry': 'to be anxious',
        'worship': 'to adore',
        'wrap': 'to cover',
        'wreck': 'to destroy',
        'wrestle': 'to grapple',
        'write': 'to compose text',
        'yell': 'to shout',
        'yield': 'to give way',
        'zoom': 'to move quickly'
    };

    return meanings[verb] || verb;
}

// Helper function to get V3 form of a verb
function getV3Form(verb) {
    // Irregular verbs mapping
    const irregularV3 = {
        'go': 'gone', 'come': 'come', 'see': 'seen', 'take': 'taken', 'give': 'given',
        'get': 'got/gotten', 'make': 'made', 'know': 'known', 'think': 'thought', 'say': 'said',
        'find': 'found', 'tell': 'told', 'become': 'become', 'leave': 'left', 'feel': 'felt',
        'bring': 'brought', 'begin': 'begun', 'keep': 'kept', 'hold': 'held', 'write': 'written',
        'stand': 'stood', 'hear': 'heard', 'let': 'let', 'mean': 'meant', 'set': 'set',
        'meet': 'met', 'run': 'run', 'pay': 'paid', 'sit': 'sat', 'speak': 'spoken',
        'lie': 'lain', 'lead': 'led', 'read': 'read', 'grow': 'grown', 'lose': 'lost',
        'fall': 'fallen', 'send': 'sent', 'build': 'built', 'understand': 'understood', 'draw': 'drawn',
        'break': 'broken', 'spend': 'spent', 'cut': 'cut', 'rise': 'risen', 'drive': 'driven',
        'buy': 'bought', 'wear': 'worn', 'choose': 'chosen', 'seek': 'sought', 'throw': 'thrown',
        'catch': 'caught', 'deal': 'dealt', 'win': 'won', 'hang': 'hung', 'sell': 'sold',
        'shoot': 'shot', 'drink': 'drunk', 'sing': 'sung', 'swim': 'swum', 'ring': 'rung',
        'bear': 'born/borne', 'beat': 'beaten', 'bend': 'bent', 'bet': 'bet', 'bid': 'bid',
        'bind': 'bound', 'bite': 'bitten', 'bleed': 'bled', 'blow': 'blown', 'breed': 'bred',
        'burn': 'burnt/burned', 'burst': 'burst', 'cast': 'cast', 'cost': 'cost', 'creep': 'crept',
        'dig': 'dug', 'dive': 'dived', 'dream': 'dreamt/dreamed', 'feed': 'fed', 'fight': 'fought',
        'flee': 'fled', 'fling': 'flung', 'fly': 'flown', 'forbid': 'forbidden', 'forget': 'forgotten',
        'forgive': 'forgiven', 'freeze': 'frozen', 'grind': 'ground', 'hide': 'hidden', 'hit': 'hit',
        'hurt': 'hurt', 'kneel': 'knelt', 'lay': 'laid', 'leap': 'leapt/leaped', 'lend': 'lent',
        'light': 'lit', 'put': 'put', 'quit': 'quit', 'ride': 'ridden', 'saw': 'sawn/sawed',
        'shake': 'shaken', 'shine': 'shone', 'show': 'shown', 'shrink': 'shrunk', 'shut': 'shut',
        'sink': 'sunk', 'sleep': 'slept', 'slide': 'slid', 'sling': 'slung', 'slit': 'slit',
        'smell': 'smelt/smelled', 'sow': 'sown/sowed', 'speed': 'sped', 'spell': 'spelt/spelled', 'spill': 'spilt/spilled',
        'spin': 'spun', 'spit': 'spat', 'split': 'split', 'spoil': 'spoilt/spoiled', 'spread': 'spread',
        'spring': 'sprung', 'steal': 'stolen', 'stick': 'stuck', 'sting': 'stung', 'stink': 'stunk',
        'stride': 'stridden', 'strike': 'struck/stricken', 'string': 'strung', 'strive': 'striven', 'swear': 'sworn',
        'sweep': 'swept', 'swell': 'swollen', 'swing': 'swung', 'teach': 'taught', 'tear': 'torn',
        'thrust': 'thrust', 'tread': 'trodden', 'wake': 'woken', 'weave': 'woven', 'weep': 'wept',
        'wind': 'wound', 'wring': 'wrung'
    };

    if (irregularV3[verb]) {
        return irregularV3[verb];
    }

    // For regular verbs, V3 is same as V2
    return getV2Form(verb);
}

// Helper function to check if verb is irregular
function isIrregular(verb) {
    const irregularVerbs = [
        'go', 'come', 'see', 'take', 'give', 'get', 'make', 'know', 'think', 'say',
        'find', 'tell', 'become', 'leave', 'feel', 'bring', 'begin', 'keep', 'hold', 'write',
        'stand', 'hear', 'let', 'mean', 'set', 'meet', 'run', 'pay', 'sit', 'speak',
        'lie', 'lead', 'read', 'grow', 'lose', 'fall', 'send', 'build', 'understand', 'draw',
        'break', 'spend', 'cut', 'rise', 'drive', 'buy', 'wear', 'choose', 'seek', 'throw',
        'catch', 'deal', 'win', 'hang', 'sell', 'shoot', 'drink', 'sing', 'swim', 'ring',
        'bear', 'beat', 'bend', 'bet', 'bid', 'bind', 'bite', 'bleed', 'blow', 'breed',
        'burn', 'burst', 'cast', 'cost', 'creep', 'dig', 'dive', 'dream', 'feed', 'fight',
        'flee', 'fling', 'fly', 'forbid', 'forget', 'forgive', 'freeze', 'grind', 'hide', 'hit',
        'hurt', 'kneel', 'lay', 'leap', 'lend', 'light', 'put', 'quit', 'ride', 'saw',
        'shake', 'shine', 'show', 'shrink', 'shut', 'sink', 'sleep', 'slide', 'sling', 'slit',
        'smell', 'sow', 'speed', 'spell', 'spill', 'spin', 'spit', 'split', 'spoil', 'spread',
        'spring', 'steal', 'stick', 'sting', 'stink', 'stride', 'strike', 'string', 'strive', 'swear',
        'sweep', 'swell', 'swing', 'teach', 'tear', 'thrust', 'tread', 'wake', 'weave', 'weep',
        'wind', 'wring'
    ];

    return irregularVerbs.includes(verb);
}