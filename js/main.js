// Main Application Module

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeState();
    checkDarkMode();
    cleanOldCache();
    initIntersectionObserver();

    // Load additional verbs automatically
    fetchMoreVerbs().then(verbs => {
        if (verbs && verbs.length > 0) {
            console.log('Loaded additional verbs:', verbs.length);
            // Update button if verbs are loaded
            const button = document.getElementById('loadMoreVerbsBtn');
            if (button) {
                document.getElementById('loadMoreText').innerHTML = `✅ ${verbs.length} verbs loaded`;
                button.classList.remove('bg-purple-500');
                button.classList.add('bg-green-500');
            }
            // Update stats
            updateStats();
        }
    }).catch(err => {
        console.error('Failed to load additional verbs:', err);
    });

    // Fetch word list and vocabulary, then load content
    Promise.all([
        fetchWordList(),
        fetchVocabularyFromAPI().then(vocab => {
            State.vocabularyFromAPI = vocab;
            console.log('Loaded vocabulary from API:', vocab.length);
        })
    ]).then(() => {
        loadContent();
        updateStats();
    });
});

// Load Content with Lazy Loading
function loadContent() {
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = '';

    // Reset pagination
    State.currentPage = 1;
    State.hasMoreData = true;
    State.isLoading = false;

    // Disconnect old observer
    if (State.observer) {
        State.observer.disconnect();
    }

    let allData = getCurrentData();
    console.log('Loading content, category:', State.currentCategory, 'data:', allData);

    // Show no results message if needed
    document.getElementById('noResults').classList.toggle('hidden', allData.length > 0);

    // Special handling for verbs and vocabulary - always show table
    if (State.currentCategory === 'verbs') {
        contentArea.innerHTML = createVerbsTable(allData);
        State.hasMoreData = false; // No lazy loading for table view
        updateStats();
        return; // Exit early for table view
    }

    // Special handling for vocabulary - show table
    if (State.currentCategory === 'vocabulary') {
        contentArea.innerHTML = createVocabularyTable(allData);
        State.hasMoreData = false; // No lazy loading for table view
        updateStats();
        return; // Exit early for table view
    }

    // Handle regular card view with lazy loading for other categories
    if (allData.length > 0) {
        // Initial load with lazy loading
        const itemsToShow = allData.slice(0, State.itemsPerPage);
        console.log('Items to show:', itemsToShow);

        itemsToShow.forEach(item => {
            const cardHtml = createCardForItem(item);
            console.log('Card HTML for item:', item, 'HTML:', cardHtml);
            if (cardHtml) {
                contentArea.innerHTML += cardHtml;
            }
        });

        // Check if we need lazy loading
        if (allData.length > State.itemsPerPage) {
            State.hasMoreData = true;

            // Add a status div to show count
            const statusDiv = document.createElement('div');
            statusDiv.id = 'loadStatus';
            statusDiv.className = 'col-span-full text-center text-sm text-gray-500 dark:text-gray-400 py-4';
            statusDiv.innerHTML = `Showing ${itemsToShow.length} of ${allData.length.toLocaleString()} items`;
            contentArea.appendChild(statusDiv);

            // Add sentinel element for intersection observer
            addLoadMoreSentinel();
        } else {
            State.hasMoreData = false;
        }
    } else {
        // Show loading skeleton if we're waiting for data
        if (State.currentCategory === 'common' && State.wordListCache.length === 0) {
            showLoadingSkeleton();
            // Try fetching word list again
            fetchWordList().then(() => {
                if (State.wordListCache.length > 0) {
                    loadContent(); // Reload after fetching
                }
            });
        }
    }

    // Update stats with new word count
    updateStats();
}

// Get current data based on filters and category
function getCurrentData() {
    let allData = [];

    // Combine data based on category
    if (State.currentCategory === 'all') {
        allData = [
            ...database.grammar,
            ...database.verbs,
            ...database.adjectives,
            ...database.vocabulary,
            ...database.common,
            ...State.wordListCache.slice(0, 1000) // Include first 1000 from word list
        ];
    } else if (State.currentCategory === 'grammar') {
        allData = database.grammar;
    } else if (State.currentCategory === 'verbs') {
        allData = getFilteredVerbs();
    } else if (State.currentCategory === 'adjectives') {
        allData = database.adjectives;
    } else if (State.currentCategory === 'vocabulary') {
        // Combine local and API vocabulary
        allData = [...database.vocabulary, ...State.vocabularyFromAPI, ...State.additionalVocabulary];

        // Apply alphabet filter
        if (State.currentVocabLetter && State.currentVocabLetter !== 'all') {
            allData = allData.filter(item => {
                const word = item.word || item.english || '';
                return word.toLowerCase().startsWith(State.currentVocabLetter.toLowerCase());
            });
        }

        // Apply search filter for vocabulary
        if (State.vocabSearchTerm) {
            allData = allData.filter(item => {
                const word = (item.word || item.english || '').toLowerCase();
                const meaning = (item.meaning || '').toLowerCase();
                const topic = (item.topic || '').toLowerCase();
                return word.includes(State.vocabSearchTerm) ||
                       meaning.includes(State.vocabSearchTerm) ||
                       topic.includes(State.vocabSearchTerm);
            });
        }

        // Sort alphabetically
        allData.sort((a, b) => {
            const wordA = (a.word || a.english || '').toLowerCase();
            const wordB = (b.word || b.english || '').toLowerCase();
            return wordA.localeCompare(wordB);
        });
    } else if (State.currentCategory === 'common') {
        allData = [...database.common, ...State.wordListCache];

        // Apply alphabet filter
        if (State.currentLetter && State.currentLetter !== 'all') {
            allData = allData.filter(item => {
                const word = item.word || item.english || '';
                return word.toLowerCase().startsWith(State.currentLetter.toLowerCase());
            });
        }

        // Apply search filter for common words
        if (State.commonSearchTerm) {
            allData = allData.filter(item => {
                const word = (item.word || item.english || '').toLowerCase();
                const meaning = (item.meaning || '').toLowerCase();
                return word.includes(State.commonSearchTerm) || meaning.includes(State.commonSearchTerm);
            });
        }

        // Apply sorting
        if (State.commonSortOrder === 'alphabetical') {
            allData.sort((a, b) => {
                const wordA = (a.word || a.english || '').toLowerCase();
                const wordB = (b.word || b.english || '').toLowerCase();
                return wordA.localeCompare(wordB);
            });
        } else if (State.commonSortOrder === 'frequency') {
            // Word list items are already in frequency order
            // Local common words should come after
            const wordListItems = allData.filter(item => item.source === 'wordlist');
            const localItems = allData.filter(item => item.source !== 'wordlist');
            allData = [...wordListItems, ...localItems];
        }
    } else if (State.currentCategory === 'online') {
        allData = State.onlineResults;
    }

    // Apply search filter
    if (State.searchTerm && State.currentCategory !== 'online') {
        allData = allData.filter(item => {
            const searchableText = JSON.stringify(item).toLowerCase();
            return searchableText.includes(State.searchTerm.toLowerCase());
        });
    }

    // Add online results if in 'all' mode
    if (State.currentCategory === 'all' && State.onlineResults.length > 0) {
        allData = [...allData, ...State.onlineResults];
    }

    return allData;
}

// Get filtered verbs
function getFilteredVerbs() {
    // Combine local and additional verbs
    let verbs = [...database.verbs];

    // Add additional verbs if loaded
    if (State.additionalVerbs && State.additionalVerbs.length > 0) {
        verbs = [...verbs, ...State.additionalVerbs];
    }

    if (State.currentVerbType !== 'all') {
        verbs = verbs.filter(verb => verb.type === State.currentVerbType);
    }

    if (State.verbSearchTerm) {
        verbs = verbs.filter(verb => {
            const searchText = `${verb.v1} ${verb.v2} ${verb.v3} ${verb.meaning} ${verb.type}`.toLowerCase();
            return searchText.includes(State.verbSearchTerm);
        });
    }

    // Sort verbs if in table view
    if (State.currentVerbView === 'table') {
        verbs.sort((a, b) => {
            switch(State.currentVerbSort) {
                case 'v1': return a.v1.localeCompare(b.v1);
                case 'v2': return a.v2.localeCompare(b.v2);
                case 'v3': return a.v3.localeCompare(b.v3);
                case 'meaning': return a.meaning.localeCompare(b.meaning);
                default: return 0;
            }
        });
    }

    return verbs;
}

// Update Statistics
function updateStats() {
    const localWords = database.verbs.length +
                      database.adjectives.length +
                      database.vocabulary.length +
                      database.grammar.length +
                      database.common.length;

    const totalWords = localWords + State.wordListCache.length;
    const cachedCount = Object.keys(State.apiCache).length;

    document.getElementById('totalWords').textContent = totalWords.toLocaleString();
    document.getElementById('favoriteCount').textContent = State.favorites.length;
    document.getElementById('cachedCount').textContent = cachedCount;
    document.getElementById('learnedCount').textContent = State.learned.length;
    document.getElementById('cacheInfo').textContent = `📦 ${cachedCount} cached`;

    // Update settings modal stats
    if (document.getElementById('cacheStats')) {
        document.getElementById('cacheStats').textContent = cachedCount;
        document.getElementById('localStats').textContent = `${localWords.toLocaleString()} + ${State.wordListCache.length.toLocaleString()} from API`;

        // Calculate storage size
        const storageSize = new Blob([JSON.stringify(localStorage)]).size;
        document.getElementById('storageStats').textContent = `${(storageSize / 1024).toFixed(1)} KB`;
    }

    // Update vocabulary count in button
    const vocabButton = document.getElementById('vocabCount');
    if (vocabButton) {
        const totalVocab = database.vocabulary.length + State.vocabularyFromAPI.length;
        vocabButton.textContent = totalVocab > 0 ? `(${totalVocab})` : '';
    }
}