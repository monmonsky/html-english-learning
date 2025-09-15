// Configuration and Constants
const Config = {
    CACHE_KEY: 'englishLearningCache',
    CACHE_EXPIRY: 30 * 24 * 60 * 60 * 1000, // 30 days
    ITEMS_PER_PAGE: 20,
    WORD_LIST_CACHE_DURATION: 7 * 24 * 60 * 60 * 1000, // 7 days
    MAX_WORD_LIST_SIZE: 3000,
    API_ENDPOINTS: {
        DICTIONARY: 'https://api.dictionaryapi.dev/api/v2/entries/en/',
        WORD_LIST: 'https://raw.githubusercontent.com/first20hours/google-10000-english/master/google-10000-english-no-swears.txt',
        TRANSLATION: 'https://api.mymemory.translated.net/get',
        DATAMUSE: 'https://api.datamuse.com/words'
    }
};

// State Management
const State = {
    currentCategory: 'verbs', // Changed default to verbs
    currentVerbType: 'all',
    currentVerbView: 'table', // Changed default to table
    currentVerbSort: 'v1',
    searchTerm: '',
    verbSearchTerm: '',
    searchTimeout: null,
    favorites: [],
    learned: [],
    apiCache: {},
    onlineResults: [],
    currentPage: 1,
    itemsPerPage: Config.ITEMS_PER_PAGE,
    isLoading: false,
    hasMoreData: true,
    observer: null,
    wordListCache: [],
    additionalVerbs: [],
    currentLetter: 'all',
    commonSearchTerm: '',
    commonSortOrder: 'alphabetical',
    vocabularyFromAPI: [],
    currentVocabLetter: 'all',
    vocabSearchTerm: '',
    additionalVocabulary: []
};

// Initialize state from localStorage
function initializeState() {
    State.favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    State.learned = JSON.parse(localStorage.getItem('learned') || '[]');
    State.apiCache = JSON.parse(localStorage.getItem(Config.CACHE_KEY) || '{}');
}