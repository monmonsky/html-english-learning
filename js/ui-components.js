// UI Components Module - Card Creation Functions

// Create Grammar Card
function createGrammarCard(item) {
    const isLearned = State.learned.includes(item.id);
    return `
        <div class="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm card-hover">
            <div class="flex justify-between items-start mb-4">
                <h3 class="text-lg font-semibold text-blue-600 dark:text-blue-400">${item.title}</h3>
                <button onclick="toggleLearned(${item.id})" class="text-2xl">
                    ${isLearned ? '✅' : '⭕'}
                </button>
            </div>
            <div class="space-y-3">
                <div>
                    <p class="font-medium text-gray-900 dark:text-gray-100">${item.english}</p>
                    <p class="text-sm text-gray-600 dark:text-gray-400 italic">${item.indonesian}</p>
                </div>
                <div class="pt-3 border-t border-gray-200 dark:border-gray-700">
                    <p class="text-sm text-gray-700 dark:text-gray-300">${item.explanation}</p>
                </div>
                <div class="pt-2">
                    <p class="text-xs text-gray-500 dark:text-gray-500 mb-1">Examples:</p>
                    ${item.examples.map(ex => `<p class="text-sm text-gray-600 dark:text-gray-400">• ${ex}</p>`).join('')}
                </div>
            </div>
        </div>
    `;
}

// Create Verb Card
function createVerbCard(item) {
    const isFavorite = State.favorites.includes(item.id);
    const typeColor = item.type === 'irregular' ? 'text-orange-500' : 'text-green-500';
    const typeBgColor = item.type === 'irregular' ? 'bg-orange-100 dark:bg-orange-900' : 'bg-green-100 dark:bg-green-900';

    return `
        <div class="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm card-hover">
            <div class="flex justify-between items-start mb-4">
                <span class="text-xs ${typeColor} ${typeBgColor} px-2 py-1 rounded-full font-semibold uppercase">${item.type}</span>
                <button onclick="toggleFavorite(${item.id})" class="text-2xl">
                    ${isFavorite ? '⭐' : '☆'}
                </button>
            </div>
            <div class="grid grid-cols-3 gap-2 mb-3">
                <div class="text-center">
                    <p class="text-xs text-gray-500 dark:text-gray-500">V1 (Present)</p>
                    <p class="font-bold text-green-600 dark:text-green-400 text-lg">${item.v1}</p>
                </div>
                <div class="text-center">
                    <p class="text-xs text-gray-500 dark:text-gray-500">V2 (Past)</p>
                    <p class="font-bold text-blue-600 dark:text-blue-400 text-lg">${item.v2}</p>
                </div>
                <div class="text-center">
                    <p class="text-xs text-gray-500 dark:text-gray-500">V3 (Past Part.)</p>
                    <p class="font-bold text-orange-600 dark:text-orange-400 text-lg">${item.v3}</p>
                </div>
            </div>
            <div class="space-y-3">
                <div class="text-center pt-3 border-t border-gray-200 dark:border-gray-700">
                    <p class="text-gray-700 dark:text-gray-300 font-medium">📖 ${item.meaning}</p>
                </div>
                <div class="pt-3 border-t border-gray-200 dark:border-gray-700">
                    <p class="text-sm text-gray-700 dark:text-gray-300">
                        ${item.isDynamic
                            ? '🔍 Dynamically detected verb pattern'
                            : item.type === 'irregular'
                                ? '⚠️ Irregular verb - must be memorized, doesn\'t follow -ed pattern'
                                : '✅ Regular verb - adds -ed for past forms'}
                    </p>
                </div>
                <div class="pt-2">
                    <p class="text-xs text-gray-500 dark:text-gray-500 mb-1">Examples:</p>
                    <p class="text-sm text-gray-600 dark:text-gray-400">• I <span class="text-green-600 dark:text-green-400 font-semibold">${item.v1}</span> (present)</p>
                    <p class="text-sm text-gray-600 dark:text-gray-400">• I <span class="text-blue-600 dark:text-blue-400 font-semibold">${item.v2}</span> (past)</p>
                    <p class="text-sm text-gray-600 dark:text-gray-400">• I have <span class="text-orange-600 dark:text-orange-400 font-semibold">${item.v3}</span> (perfect)</p>
                </div>
                ${item.highlighted ?
                    `<div class="mt-3 text-center">
                        <span class="text-xs bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 px-2 py-1 rounded-full">
                            ✨ Found in translation ${item.foundForm ? `(${item.foundForm} form)` : ''}
                        </span>
                    </div>`
                    : ''}
                ${item.description ?
                    `<div class="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded">
                        <p class="text-sm text-gray-700 dark:text-gray-300">${item.description}</p>
                    </div>`
                    : ''}
            </div>
        </div>
    `;
}

// Create Adjective Card
function createAdjectiveCard(item) {
    const isFavorite = State.favorites.includes(item.id);
    const typeEmoji = {
        feeling: '😊',
        size: '📏',
        appearance: '👀',
        temperature: '🌡️',
        condition: '📦',
        quality: '⭐'
    };
    return `
        <div class="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm card-hover">
            <div class="flex justify-between items-start mb-4">
                <span class="text-2xl">${typeEmoji[item.type] || '📝'}</span>
                <button onclick="toggleFavorite(${item.id})" class="text-2xl">
                    ${isFavorite ? '⭐' : '☆'}
                </button>
            </div>
            <div class="text-center mb-3">
                <h3 class="text-2xl font-bold text-purple-600 dark:text-purple-400">${item.word}</h3>
                <p class="text-gray-600 dark:text-gray-400 mt-1">${item.meaning}</p>
            </div>
            <div class="bg-gray-100 dark:bg-gray-700 rounded p-3">
                <p class="text-sm text-gray-700 dark:text-gray-300">
                    <span class="text-gray-500 dark:text-gray-500">Example:</span><br>
                    "${item.example}"
                </p>
            </div>
        </div>
    `;
}

// Create Vocabulary Card
function createVocabularyCard(item) {
    const isFavorite = State.favorites.includes(item.id);
    const topicEmoji = {
        family: '👨‍👩‍👧‍👦',
        kitchen: '🍽️',
        daily: '☀️',
        numbers: '🔢',
        time: '⏰',
        food: '🍕'
    };
    return `
        <div class="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm card-hover">
            <div class="flex justify-between items-start mb-4">
                <span class="text-2xl">${topicEmoji[item.topic] || '📚'}</span>
                <button onclick="toggleFavorite(${item.id})" class="text-2xl">
                    ${isFavorite ? '⭐' : '☆'}
                </button>
            </div>
            <div class="text-center">
                <h3 class="text-xl font-bold text-gray-900 dark:text-gray-100">${item.word}</h3>
                <p class="text-gray-600 dark:text-gray-400 mt-2">📖 ${item.meaning}</p>
                <span class="inline-block mt-3 px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-xs text-gray-600 dark:text-gray-400">
                    ${item.topic}
                </span>
            </div>
        </div>
    `;
}

// Create Common Word Card
function createCommonWordCard(item) {
    const isFavorite = State.favorites.includes(item.id);
    const frequencyColor = {
        'very high': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
        'high': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
        'medium': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
        'low': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
    };
    return `
        <div class="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm card-hover">
            <div class="flex justify-between items-start mb-4">
                <span class="text-xs ${frequencyColor[item.frequency] || frequencyColor['medium']} px-2 py-1 rounded-full">
                    ${item.frequency || 'common'}
                </span>
                <button onclick="toggleFavorite(${item.id})" class="text-2xl">
                    ${isFavorite ? '⭐' : '☆'}
                </button>
            </div>
            <div class="text-center">
                <h3 class="text-2xl font-bold text-gray-900 dark:text-gray-100">${item.word}</h3>
                <p class="text-gray-600 dark:text-gray-400 mt-2">📖 ${item.meaning}</p>
            </div>
        </div>
    `;
}

// Create Verbs Table View
function createVerbsTable(verbs) {
    if (verbs.length === 0) return '';

    let irregularCount = verbs.filter(v => v.type === 'irregular').length;
    let regularCount = verbs.filter(v => v.type === 'regular').length;

    let html = `
        <div class="col-span-full">
            <!-- Stats Summary -->
            <div class="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm mb-4">
                <div class="flex justify-around text-center">
                    <div>
                        <p class="text-2xl font-bold text-blue-600 dark:text-blue-400">${verbs.length}</p>
                        <p class="text-sm text-gray-600 dark:text-gray-400">Total Verbs</p>
                    </div>
                    <div>
                        <p class="text-2xl font-bold text-orange-600 dark:text-orange-400">${irregularCount}</p>
                        <p class="text-sm text-gray-600 dark:text-gray-400">Irregular</p>
                    </div>
                    <div>
                        <p class="text-2xl font-bold text-green-600 dark:text-green-400">${regularCount}</p>
                        <p class="text-sm text-gray-600 dark:text-gray-400">Regular</p>
                    </div>
                </div>
            </div>

            <!-- Table -->
            <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
                <div class="overflow-x-auto">
                    <table class="w-full">
                        <thead class="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    #
                                </th>
                                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    Type
                                </th>
                                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    V1 (Present)
                                </th>
                                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    V2 (Past)
                                </th>
                                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    V3 (Past Participle)
                                </th>
                                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    Meaning
                                </th>
                                <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
    `;

    verbs.forEach((verb, index) => {
        const isFavorite = State.favorites.includes(verb.id);
        const isLearned = State.learned.includes(verb.id);
        const typeColor = verb.type === 'irregular' ? 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200' : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
        const rowColor = index % 2 === 0 ? '' : 'bg-gray-50 dark:bg-gray-900';

        html += `
            <tr class="${rowColor} hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                <td class="px-4 py-3 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    ${index + 1}
                </td>
                <td class="px-4 py-3 whitespace-nowrap">
                    <span class="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${typeColor}">
                        ${verb.type}
                    </span>
                </td>
                <td class="px-4 py-3 whitespace-nowrap text-sm font-bold text-green-600 dark:text-green-400">
                    ${verb.v1}
                </td>
                <td class="px-4 py-3 whitespace-nowrap text-sm font-bold text-blue-600 dark:text-blue-400">
                    ${verb.v2}
                </td>
                <td class="px-4 py-3 whitespace-nowrap text-sm font-bold text-orange-600 dark:text-orange-400">
                    ${verb.v3}
                </td>
                <td class="px-4 py-3 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                    📖 ${verb.meaning}
                </td>
                <td class="px-4 py-3 whitespace-nowrap text-center">
                    <button onclick="toggleFavorite(${verb.id})" class="text-xl mx-1 hover:scale-110 transition-transform" title="Favorite">
                        ${isFavorite ? '⭐' : '☆'}
                    </button>
                    <button onclick="toggleLearned(${verb.id})" class="text-xl mx-1 hover:scale-110 transition-transform" title="Mark as learned">
                        ${isLearned ? '✅' : '⭕'}
                    </button>
                    <button onclick="speakText('${verb.v1}')" class="text-xl mx-1 hover:scale-110 transition-transform" title="Pronounce">
                        🔊
                    </button>
                </td>
            </tr>
        `;
    });

    html += `
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Quick Study Tips -->
            <div class="mt-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                <h3 class="text-sm font-semibold text-blue-800 dark:text-blue-200 mb-3">💡 Study Tips & Grammar Usage:</h3>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div class="space-y-2">
                        <h4 class="font-semibold text-green-700 dark:text-green-300">V1 (Present/Base Form)</h4>
                        <ul class="text-blue-700 dark:text-blue-300 space-y-1">
                            <li>• Simple present: I <span class="font-bold">eat</span> rice</li>
                            <li>• After modal: I can <span class="font-bold">eat</span></li>
                            <li>• After 'to': I want to <span class="font-bold">eat</span></li>
                            <li>• Questions: Do you <span class="font-bold">eat</span>?</li>
                        </ul>
                    </div>
                    <div class="space-y-2">
                        <h4 class="font-semibold text-blue-700 dark:text-blue-300">V2 (Past Simple)</h4>
                        <ul class="text-blue-700 dark:text-blue-300 space-y-1">
                            <li>• Past events: I <span class="font-bold">ate</span> yesterday</li>
                            <li>• Finished actions: She <span class="font-bold">went</span> home</li>
                            <li>• Past habits: We <span class="font-bold">played</span> daily</li>
                            <li>• Time markers: last week, ago, in 2020</li>
                        </ul>
                    </div>
                    <div class="space-y-2">
                        <h4 class="font-semibold text-orange-700 dark:text-orange-300">V3 (Past Participle)</h4>
                        <ul class="text-blue-700 dark:text-blue-300 space-y-1">
                            <li>• Perfect tenses: I have <span class="font-bold">eaten</span></li>
                            <li>• Passive voice: It was <span class="font-bold">done</span></li>
                            <li>• After 'have/has/had': She has <span class="font-bold">gone</span></li>
                            <li>• Adjectives: The <span class="font-bold">broken</span> glass</li>
                        </ul>
                    </div>
                </div>
                <div class="mt-3 pt-3 border-t border-blue-200 dark:border-blue-800">
                    <p class="text-blue-700 dark:text-blue-300">
                        <span class="font-semibold">📌 Remember:</span> Irregular verbs (${irregularCount}) must be memorized individually,
                        while regular verbs (${regularCount}) follow the simple -ed pattern for V2 and V3.
                    </p>
                </div>
            </div>
        </div>
    `;

    return html;
}

// Create Vocabulary Table
function createVocabularyTable(vocabularyList) {
    if (!vocabularyList || vocabularyList.length === 0) {
        return `
            <div class="col-span-full text-center py-12">
                <p class="text-gray-500 dark:text-gray-400">No vocabulary found. Loading from API...</p>
            </div>
        `;
    }

    let html = `
        <div class="col-span-full">
            <div class="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
                <!-- Table Header Info -->
                <div class="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-4">
                    <div class="flex items-center justify-between">
                        <div>
                            <h2 class="text-xl font-bold">📚 Vocabulary Table</h2>
                            <p class="text-sm opacity-90 mt-1">Essential English vocabulary with meanings and examples</p>
                        </div>
                        <div class="text-right">
                            <p class="text-2xl font-bold">${vocabularyList.length}</p>
                            <p class="text-sm">Total Words</p>
                        </div>
                    </div>
                </div>

                <!-- Search Bar -->
                <div class="p-4 border-b border-gray-200 dark:border-gray-700">
                    <input
                        type="text"
                        id="vocabTableSearch"
                        placeholder="Search vocabulary..."
                        onkeyup="filterVocabularyTable()"
                        class="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                </div>

                <!-- Table -->
                <div class="overflow-x-auto">
                    <table class="w-full" id="vocabularyTable">
                        <thead class="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600" onclick="sortVocabularyTable('word')">
                                    Word ↕
                                </th>
                                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                    Meaning
                                </th>
                                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                    Example
                                </th>
                                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                    Category
                                </th>
                                <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
    `;

    vocabularyList.forEach((vocab, index) => {
        const isFavorite = State.favorites.includes(vocab.id || `vocab_${index}`);
        const isLearned = State.learned.includes(vocab.id || `vocab_${index}`);

        html += `
            <tr class="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors vocab-row">
                <td class="px-4 py-3 whitespace-nowrap">
                    <span class="text-sm font-bold text-purple-600 dark:text-purple-400">
                        ${vocab.word || vocab.english || ''}
                    </span>
                </td>
                <td class="px-4 py-3">
                    <span class="text-sm text-gray-700 dark:text-gray-300">
                        ${vocab.meaning || vocab.indonesian || ''}
                    </span>
                </td>
                <td class="px-4 py-3">
                    <span class="text-sm text-gray-600 dark:text-gray-400 italic">
                        ${vocab.example || vocab.sentence || '-'}
                    </span>
                </td>
                <td class="px-4 py-3 whitespace-nowrap">
                    <span class="text-xs px-2 py-1 rounded-full ${
                        vocab.category === 'basic' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                        vocab.category === 'intermediate' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                        vocab.category === 'advanced' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' :
                        'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                    }">
                        ${vocab.category || vocab.type || 'general'}
                    </span>
                </td>
                <td class="px-4 py-3 whitespace-nowrap text-center">
                    <button onclick="toggleFavorite('${vocab.id || `vocab_${index}`}')" class="text-xl mx-1 hover:scale-110 transition-transform" title="Favorite">
                        ${isFavorite ? '⭐' : '☆'}
                    </button>
                    <button onclick="toggleLearned('${vocab.id || `vocab_${index}`}')" class="text-xl mx-1 hover:scale-110 transition-transform" title="Mark as learned">
                        ${isLearned ? '✅' : '⭕'}
                    </button>
                    <button onclick="speakText('${vocab.word || vocab.english || ''}')" class="text-xl mx-1 hover:scale-110 transition-transform" title="Pronounce">
                        🔊
                    </button>
                    ${vocab.source === 'api' ?
                        `<button onclick="fetchAndShowDefinition('${vocab.word}')" class="text-xl mx-1 hover:scale-110 transition-transform" title="Get definition">
                            📖
                        </button>` : ''
                    }
                </td>
            </tr>
        `;
    });

    html += `
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Vocabulary Tips -->
            <div class="mt-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
                <h3 class="text-sm font-semibold text-purple-800 dark:text-purple-200 mb-3">💡 Vocabulary Learning Tips:</h3>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div>
                        <h4 class="font-semibold text-purple-700 dark:text-purple-300">Context Learning</h4>
                        <p class="text-purple-600 dark:text-purple-400">Learn words in sentences, not isolation</p>
                    </div>
                    <div>
                        <h4 class="font-semibold text-purple-700 dark:text-purple-300">Spaced Repetition</h4>
                        <p class="text-purple-600 dark:text-purple-400">Review words at increasing intervals</p>
                    </div>
                    <div>
                        <h4 class="font-semibold text-purple-700 dark:text-purple-300">Active Usage</h4>
                        <p class="text-purple-600 dark:text-purple-400">Use new words in your own sentences</p>
                    </div>
                </div>
            </div>
        </div>
    `;

    return html;
}

// Create Online Result Card
function createOnlineCard(item) {
    const isFavorite = State.favorites.includes(item.id);

    // For translations
    if (item.type === 'translation') {
        return `
            <div class="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm card-hover">
                <div class="flex justify-between items-start mb-4">
                    <span class="text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 px-2 py-1 rounded-full">
                        🇮🇩 → 🇬🇧 Translation
                    </span>
                    <button onclick="toggleFavorite(${item.id})" class="text-2xl">
                        ${isFavorite ? '⭐' : '☆'}
                    </button>
                </div>
                <div>
                    <p class="text-sm text-gray-500 dark:text-gray-500 mb-2">Indonesian:</p>
                    <h3 class="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">"${item.word}"</h3>
                    <p class="text-sm text-gray-500 dark:text-gray-500 mb-2">English:</p>
                    <p class="text-lg text-blue-600 dark:text-blue-400">📖 ${item.meaning}</p>
                </div>
            </div>
        `;
    }

    // For verb forms
    if (item.v1 && item.v2 && item.v3) {
        return createVerbCard(item);
    }

    // For dictionary results
    return `
        <div class="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm card-hover">
            <div class="flex justify-between items-start mb-4">
                <span class="text-xs bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 px-2 py-1 rounded-full">
                    ${item.partOfSpeech || 'Online'}
                </span>
                <button onclick="toggleFavorite(${item.id})" class="text-2xl">
                    ${isFavorite ? '⭐' : '☆'}
                </button>
            </div>
            <div>
                <h3 class="text-lg font-bold text-gray-900 dark:text-gray-100">${item.word}</h3>
                ${item.phonetic ? `<p class="text-sm text-gray-500 dark:text-gray-500 mb-2">${item.phonetic}</p>` : ''}
                <p class="text-gray-700 dark:text-gray-300 mt-2">${item.definition || item.meaning || ''}</p>
                ${item.example ? `<p class="text-sm text-gray-600 dark:text-gray-400 italic mt-2">"${item.example}"</p>` : ''}
                ${item.synonyms ? `<p class="text-xs text-gray-500 dark:text-gray-500 mt-2">Synonyms: ${item.synonyms}</p>` : ''}
            </div>
        </div>
    `;
}

// Create Word List Card
function createWordListCard(item) {
    const isFavorite = State.favorites.includes(item.id);
    const frequencyColor = {
        'very high': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
        'high': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
        'medium': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
        'low': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
    };

    return `
        <div class="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm card-hover lazy-card" data-word="${item.word}">
            <div class="flex justify-between items-start mb-4">
                <span class="text-xs ${frequencyColor[item.frequency] || frequencyColor['medium']} px-2 py-1 rounded-full">
                    ${item.frequency || 'common'}
                </span>
                <div class="flex gap-1">
                    <button onclick="fetchAndShowDefinition('${item.word}')" class="text-xl hover:scale-110 transition-transform" title="Get definition">
                        📖
                    </button>
                    <button onclick="toggleFavorite('${item.id}')" class="text-xl hover:scale-110 transition-transform">
                        ${isFavorite ? '⭐' : '☆'}
                    </button>
                </div>
            </div>
            <div class="text-center">
                <h3 class="text-2xl font-bold text-gray-900 dark:text-gray-100">${item.word}</h3>
                <div id="definition-${item.word}" class="mt-3 text-sm text-gray-600 dark:text-gray-400">
                    <button onclick="fetchAndShowDefinition('${item.word}')" class="text-blue-500 hover:text-blue-600">
                        Click to load definition
                    </button>
                </div>
            </div>
        </div>
    `;
}