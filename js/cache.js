// Cache Management Module

// Get cached word
function getCachedWord(word) {
    const cached = State.apiCache[word.toLowerCase()];
    if (!cached) return null;

    // Check if expired
    if (Date.now() - cached.timestamp > Config.CACHE_EXPIRY) {
        delete State.apiCache[word.toLowerCase()];
        saveCache();
        return null;
    }

    return cached.data;
}

// Cache word data
function cacheWord(word, data) {
    State.apiCache[word.toLowerCase()] = {
        data: data,
        timestamp: Date.now()
    };
    saveCache();
    updateStats();
}

// Save cache to localStorage
function saveCache() {
    try {
        localStorage.setItem(Config.CACHE_KEY, JSON.stringify(State.apiCache));
    } catch (e) {
        // Handle storage quota exceeded
        console.error('Storage quota exceeded, clearing old cache');
        cleanOldCache();
    }
}

// Clean old cache entries
function cleanOldCache() {
    const now = Date.now();
    let cleaned = false;

    for (const word in State.apiCache) {
        if (now - State.apiCache[word].timestamp > Config.CACHE_EXPIRY) {
            delete State.apiCache[word];
            cleaned = true;
        }
    }

    if (cleaned) {
        saveCache();
        updateStats();
    }
}

// Clear all cache
function clearCache() {
    if (confirm('Are you sure you want to clear all cached words?')) {
        State.apiCache = {};
        localStorage.removeItem(Config.CACHE_KEY);
        updateStats();
        alert('Cache cleared successfully!');
        closeSettings();
    }
}