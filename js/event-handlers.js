// Event Handlers Module

// Dark Mode Toggle
function toggleDarkMode() {
    document.documentElement.classList.toggle('dark');
    const isDark = document.documentElement.classList.contains('dark');
    localStorage.setItem('darkMode', isDark);
    document.getElementById('darkModeIcon').textContent = isDark ? '☀️' : '🌙';
}

// Check Dark Mode on Load
function checkDarkMode() {
    if (localStorage.getItem('darkMode') === 'true' ||
        (!localStorage.getItem('darkMode') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.classList.add('dark');
        document.getElementById('darkModeIcon').textContent = '☀️';
    }
}

// Search Handlers
function handleSearch() {
    State.searchTerm = document.getElementById('searchInput').value.toLowerCase();
    document.getElementById('clearSearch').classList.toggle('hidden', !State.searchTerm);

    // Clear previous timeout
    if (State.searchTimeout) {
        clearTimeout(State.searchTimeout);
    }

    // Immediate local search
    loadContent();

    // Delayed API search if in online mode
    const searchMode = document.getElementById('searchMode').value;
    if (State.searchTerm && (searchMode === 'online' || searchMode === 'all')) {
        State.searchTimeout = setTimeout(async () => {
            await searchOnline(State.searchTerm);
        }, 500); // 500ms delay
    }
}

function clearSearch() {
    document.getElementById('searchInput').value = '';
    State.searchTerm = '';
    State.onlineResults = [];
    document.getElementById('clearSearch').classList.add('hidden');
    document.getElementById('searchStatus').classList.add('hidden');
    loadContent();
}

// Update category button styles
function updateCategoryButtons() {
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.classList.remove('bg-blue-500', 'text-white', 'active');
        btn.classList.add('bg-gray-200', 'dark:bg-gray-700');

        // Check if this button matches current category
        const btnText = btn.textContent.toLowerCase();
        if ((State.currentCategory === 'verbs' && btnText.includes('verb')) ||
            (State.currentCategory === 'grammar' && btnText.includes('grammar')) ||
            (State.currentCategory === 'adjectives' && btnText.includes('adjective')) ||
            (State.currentCategory === 'vocabulary' && btnText.includes('vocabulary')) ||
            (State.currentCategory === 'common' && btnText.includes('common')) ||
            (State.currentCategory === 'online' && btnText.includes('online'))) {
            btn.classList.remove('bg-gray-200', 'dark:bg-gray-700');
            btn.classList.add('bg-blue-500', 'text-white', 'active');
        }
    });

    // Show/hide verb controls
    document.getElementById('verbControls').classList.toggle('hidden', State.currentCategory !== 'verbs');

    // Show/hide grammar controls
    document.getElementById('grammarControls').classList.toggle('hidden', State.currentCategory !== 'grammar');

    // Show/hide vocabulary controls
    document.getElementById('vocabularyControls').classList.toggle('hidden', State.currentCategory !== 'vocabulary');

    // Show/hide common controls
    document.getElementById('commonControls').classList.toggle('hidden', State.currentCategory !== 'common');
}

// Category Filter
function filterCategory(category) {
    State.currentCategory = category;

    // Update button styles
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.classList.remove('bg-blue-500', 'text-white');
        btn.classList.add('bg-gray-200', 'dark:bg-gray-700');
    });
    event.target.classList.remove('bg-gray-200', 'dark:bg-gray-700');
    event.target.classList.add('bg-blue-500', 'text-white');

    // Show/hide verb controls
    document.getElementById('verbControls').classList.toggle('hidden', category !== 'verbs');

    // Show/hide grammar controls
    document.getElementById('grammarControls').classList.toggle('hidden', category !== 'grammar');

    // Show/hide vocabulary controls
    document.getElementById('vocabularyControls').classList.toggle('hidden', category !== 'vocabulary');

    // Show/hide common controls
    document.getElementById('commonControls').classList.toggle('hidden', category !== 'common');

    loadContent();
}

// Verb Filters
function filterVerbType(type) {
    State.currentVerbType = type;

    // Update button styles
    document.querySelectorAll('.verb-filter-btn').forEach(btn => {
        btn.classList.remove('bg-blue-500', 'text-white', 'active');
        btn.classList.add('bg-gray-200', 'dark:bg-gray-700');
    });
    event.target.classList.remove('bg-gray-200', 'dark:bg-gray-700');
    event.target.classList.add('bg-blue-500', 'text-white', 'active');

    loadContent();
}

function toggleVerbView(view) {
    State.currentVerbView = view;

    // Update button styles
    document.querySelectorAll('.view-toggle-btn').forEach(btn => {
        btn.classList.remove('bg-blue-500', 'text-white', 'active');
        btn.classList.add('bg-gray-200', 'dark:bg-gray-700');
    });
    event.target.classList.remove('bg-gray-200', 'dark:bg-gray-700');
    event.target.classList.add('bg-blue-500', 'text-white', 'active');

    // Show/hide sort options
    document.getElementById('sortOptions').classList.toggle('hidden', view !== 'table');
    document.getElementById('sortOptions').classList.toggle('flex', view === 'table');

    loadContent();
}

function sortVerbs(sortBy) {
    State.currentVerbSort = sortBy;
    loadContent();
}

function searchVerbs() {
    State.verbSearchTerm = document.getElementById('verbSearchInput').value.toLowerCase();
    loadContent();
}

// Toggle Favorites and Learned
function toggleFavorite(id) {
    // Convert to string for consistency (word list items have string IDs)
    const itemId = String(id);

    if (State.favorites.includes(itemId)) {
        State.favorites = State.favorites.filter(fav => fav !== itemId);
    } else {
        State.favorites.push(itemId);
    }
    localStorage.setItem('favorites', JSON.stringify(State.favorites));
    loadContent();
    updateStats();
}

function toggleLearned(id) {
    // Convert to string for consistency
    const itemId = String(id);

    if (State.learned.includes(itemId)) {
        State.learned = State.learned.filter(l => l !== itemId);
    } else {
        State.learned.push(itemId);
    }
    localStorage.setItem('learned', JSON.stringify(State.learned));
    loadContent();
    updateStats();
}

// Settings Modal
function showSettings() {
    document.getElementById('settingsModal').classList.remove('hidden');
    updateStats();
}

function closeSettings() {
    document.getElementById('settingsModal').classList.add('hidden');
}

// Export Data
function exportData() {
    const exportData = {
        favorites: State.favorites,
        learned: State.learned,
        cache: State.apiCache,
        exportDate: new Date().toISOString()
    };

    const dataStr = JSON.stringify(exportData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);

    const exportName = `english-learning-${new Date().toISOString().split('T')[0]}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportName);
    linkElement.click();

    alert('Data exported successfully!');
    closeSettings();
}

// Test API Connection
async function testAPI() {
    const testWord = 'hello';
    const result = await fetchFromAPI(testWord);

    if (result) {
        alert('✅ API Connection Successful!\n\nThe dictionary API is working properly.\nYou can search for any English word.');
    } else {
        alert('❌ API Connection Failed\n\nThe dictionary API might be down.\nYou can still use the local database.');
    }
}

// Random Word Feature
function showRandomWord() {
    const allItems = [
        ...database.verbs,
        ...database.adjectives,
        ...database.vocabulary,
        ...database.common.slice(0, 100)
    ];
    const randomItem = allItems[Math.floor(Math.random() * allItems.length)];

    let message = '';
    if (randomItem.v1) {
        message = `Random Verb:\n${randomItem.v1} - ${randomItem.v2} - ${randomItem.v3}\n(${randomItem.meaning})`;
    } else if (randomItem.word && randomItem.example) {
        message = `Random Adjective:\n${randomItem.word} (${randomItem.meaning})\nExample: ${randomItem.example}`;
    } else if (randomItem.word) {
        message = `Random Word:\n${randomItem.word} = ${randomItem.meaning}`;
    }

    // Create a nice modal
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
        <div class="bg-white dark:bg-gray-800 rounded-lg p-8 max-w-sm mx-4 transform transition-all scale-100 animate-pulse-slow">
            <div class="text-center">
                <span class="text-4xl mb-4 block">🎲</span>
                <pre class="text-gray-900 dark:text-gray-100 whitespace-pre-wrap font-sans">${message}</pre>
                <button onclick="this.closest('.fixed').remove()" class="mt-6 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
                    OK
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

// Text to Speech
function speakText(text) {
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-US';
        utterance.rate = 0.9;
        speechSynthesis.speak(utterance);
    }
}

// Keyboard Shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + K for search focus
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('searchInput').focus();
    }
    // Escape to clear search
    if (e.key === 'Escape') {
        if (State.searchTerm) {
            clearSearch();
        } else if (!document.getElementById('settingsModal').classList.contains('hidden')) {
            closeSettings();
        }
    }
});

// Click outside to close modal
document.getElementById('settingsModal')?.addEventListener('click', function(e) {
    if (e.target === this) {
        closeSettings();
    }
});

// Load more verbs from API
async function loadMoreVerbs() {
    const button = document.getElementById('loadMoreVerbsBtn');
    const buttonText = document.getElementById('loadMoreText');

    // Check if already loaded
    if (State.additionalVerbs && State.additionalVerbs.length > 0) {
        alert(`✅ Already loaded ${State.additionalVerbs.length} additional verbs!`);
        return;
    }

    // Show loading state
    button.disabled = true;
    buttonText.innerHTML = '⏳ Loading verbs...';

    try {
        // Fetch additional verbs
        const additionalVerbs = await fetchMoreVerbs();

        if (additionalVerbs && additionalVerbs.length > 0) {
            // Update button
            buttonText.innerHTML = `✅ Loaded ${additionalVerbs.length} verbs`;
            button.classList.remove('bg-purple-500', 'hover:bg-purple-600');
            button.classList.add('bg-green-500');

            // Reload content to show new verbs
            loadContent();
            updateStats();

            // Show success message
            setTimeout(() => {
                alert(`🎉 Successfully loaded ${additionalVerbs.length} additional irregular verbs!\n\nThe verbs include:\n• arise → arose → arisen\n• awake → awoke → awoken\n• bear → bore → born/borne\n• And ${additionalVerbs.length - 3} more...`);
            }, 100);
        } else {
            buttonText.innerHTML = '❌ Failed to load';
            button.disabled = false;
        }
    } catch (error) {
        console.error('Error loading more verbs:', error);
        buttonText.innerHTML = '❌ Error - Try again';
        button.disabled = false;
    }
}

// Common Words Filters
function filterByLetter(letter) {
    State.currentLetter = letter;

    // Update button styles
    document.querySelectorAll('.letter-filter-btn').forEach(btn => {
        btn.classList.remove('bg-blue-500', 'text-white', 'active');
        btn.classList.add('bg-gray-200', 'dark:bg-gray-700');
    });
    event.target.classList.remove('bg-gray-200', 'dark:bg-gray-700');
    event.target.classList.add('bg-blue-500', 'text-white', 'active');

    // Reset page for new filter
    State.currentPage = 1;
    loadContent();
}

function searchCommonWords() {
    State.commonSearchTerm = document.getElementById('commonSearchInput').value.toLowerCase();
    State.currentPage = 1;
    loadContent();
}

function sortCommonWords(sortOrder) {
    State.commonSortOrder = sortOrder;
    State.currentPage = 1;
    loadContent();
}

// Filter vocabulary table
function filterVocabularyTable() {
    const input = document.getElementById('vocabTableSearch');
    const filter = input.value.toLowerCase();
    const rows = document.querySelectorAll('.vocab-row');

    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(filter) ? '' : 'none';
    });
}

// Sort vocabulary table
function sortVocabularyTable(column) {
    const table = document.getElementById('vocabularyTable');
    const tbody = table.querySelector('tbody');
    const rows = Array.from(tbody.querySelectorAll('tr'));

    rows.sort((a, b) => {
        const aText = a.cells[0].textContent.trim().toLowerCase();
        const bText = b.cells[0].textContent.trim().toLowerCase();
        return aText.localeCompare(bText);
    });

    // Clear and re-add sorted rows
    tbody.innerHTML = '';
    rows.forEach(row => tbody.appendChild(row));
}

// Vocabulary Filters
function filterVocabByLetter(letter) {
    State.currentVocabLetter = letter;

    // Update button styles
    document.querySelectorAll('.vocab-letter-filter-btn').forEach(btn => {
        btn.classList.remove('bg-blue-500', 'text-white', 'active');
        btn.classList.add('bg-gray-200', 'dark:bg-gray-700');
    });
    event.target.classList.remove('bg-gray-200', 'dark:bg-gray-700');
    event.target.classList.add('bg-blue-500', 'text-white', 'active');

    // Reset page for new filter
    State.currentPage = 1;
    loadContent();
}

function searchVocabulary() {
    State.vocabSearchTerm = document.getElementById('vocabSearchInput').value.toLowerCase();
    State.currentPage = 1;
    loadContent();
}

// Scroll to top function
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// Show/hide scroll to top button based on scroll position
window.addEventListener('scroll', function() {
    const scrollBtn = document.getElementById('scrollToTop');
    if (window.pageYOffset > 300) {
        scrollBtn.classList.remove('opacity-0', 'invisible');
        scrollBtn.classList.add('opacity-100', 'visible');
    } else {
        scrollBtn.classList.add('opacity-0', 'invisible');
        scrollBtn.classList.remove('opacity-100', 'visible');
    }
});