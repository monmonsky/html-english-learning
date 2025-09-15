// Lazy Loading Module

// Initialize Intersection Observer for lazy loading
function initIntersectionObserver() {
    State.observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && State.hasMoreData && !State.isLoading) {
                loadMoreContent();
            }
        });
    }, {
        root: null,
        rootMargin: '100px',
        threshold: 0.1
    });
}

// Load more content when scrolling
function loadMoreContent() {
    if (State.isLoading || !State.hasMoreData) return;

    State.isLoading = true;
    State.currentPage++;

    // Show loading indicator
    const loadingIndicator = document.createElement('div');
    loadingIndicator.id = 'loadingMore';
    loadingIndicator.className = 'col-span-full flex justify-center py-8';
    loadingIndicator.innerHTML = `<div class="spinner"></div>`;
    document.getElementById('contentArea').appendChild(loadingIndicator);

    // Simulate loading delay then load more content
    setTimeout(() => {
        appendMoreContent();
        document.getElementById('loadingMore')?.remove();
        State.isLoading = false;
    }, 500);
}

// Append more content to the page
function appendMoreContent() {
    const contentArea = document.getElementById('contentArea');
    const startIndex = (State.currentPage - 1) * State.itemsPerPage;
    const endIndex = State.currentPage * State.itemsPerPage;

    // Remove the old sentinel and status
    document.getElementById('loadMoreSentinel')?.remove();
    document.getElementById('loadStatus')?.remove();

    let allData = getCurrentData();
    const itemsToShow = allData.slice(startIndex, endIndex);

    if (itemsToShow.length === 0) {
        State.hasMoreData = false;

        // Show completion message
        const completeDiv = document.createElement('div');
        completeDiv.className = 'col-span-full text-center py-8 text-gray-500 dark:text-gray-400';
        completeDiv.innerHTML = '✓ All items loaded';
        contentArea.appendChild(completeDiv);
        return;
    }

    // Append new cards
    itemsToShow.forEach(item => {
        const cardHtml = createCardForItem(item);
        if (cardHtml) {
            contentArea.innerHTML += cardHtml;
        }
    });

    // Update status
    const currentTotal = Math.min(State.currentPage * State.itemsPerPage, allData.length);
    const statusDiv = document.createElement('div');
    statusDiv.id = 'loadStatus';
    statusDiv.className = 'col-span-full text-center text-sm text-gray-500 dark:text-gray-400 py-4';
    statusDiv.innerHTML = `Showing ${currentTotal} of ${allData.length.toLocaleString()} items`;
    contentArea.appendChild(statusDiv);

    // Check if there's more data to load
    if (endIndex < allData.length) {
        State.hasMoreData = true;
        addLoadMoreSentinel();
    } else {
        State.hasMoreData = false;
    }
}

// Add sentinel element for intersection observer
function addLoadMoreSentinel() {
    // Remove old sentinel if exists
    document.getElementById('loadMoreSentinel')?.remove();

    const sentinel = document.createElement('div');
    sentinel.id = 'loadMoreSentinel';
    sentinel.className = 'col-span-full h-10';
    document.getElementById('contentArea').appendChild(sentinel);

    // Observe the sentinel
    if (State.observer) {
        State.observer.observe(sentinel);
    }
}

// Create card for any item type
function createCardForItem(item) {
    if (!item) return '';

    console.log('Creating card for item:', item);

    // Then check by category
    if (item.category === 'grammar') {
        return createGrammarCard(item);
    } else if (item.category === 'verbs') {
        return createVerbCard(item);
    } else if (item.category === 'adjectives') {
        return createAdjectiveCard(item);
    } else if (item.category === 'vocabulary') {
        return createVocabularyCard(item);
    } else if (item.category === 'common') {
        // Handle both local common words and wordlist items
        if (item.source === 'wordlist') {
            return createWordListCard(item);
        } else {
            return createCommonWordCard(item);
        }
    } else if (item.category === 'online') {
        // Handle all online results (translations, API results, etc.)
        console.log('Creating online card for:', item);
        const card = createOnlineCard(item);
        console.log('Created card HTML:', card);
        return card;
    }

    // Check by source as fallback
    if (item.source === 'wordlist') {
        return createWordListCard(item);
    }

    // Default fallback for any unhandled items
    console.warn('Unhandled item type:', item);
    return '';
}

// Show loading skeleton
function showLoadingSkeleton() {
    const contentArea = document.getElementById('contentArea');
    const skeletonHTML = Array(6).fill(0).map(() => `
        <div class="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
            <div class="animate-pulse">
                <div class="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-4"></div>
                <div class="h-8 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-3"></div>
                <div class="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full mb-2"></div>
                <div class="h-4 bg-gray-200 dark:bg-gray-700 rounded w-5/6"></div>
            </div>
        </div>
    `).join('');
    contentArea.innerHTML = skeletonHTML;
}