// Grammar Translation Functions

// Handle keyup event for grammar translate input
function handleGrammarTranslateKeyup(event) {
    // Translate on Enter key
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        translateGrammarText();
    }
}

// Use example text
function useGrammarExample(text) {
    document.getElementById('grammarTranslateInput').value = text;
    translateGrammarText();
}

// Clear grammar input
function clearGrammarInput() {
    document.getElementById('grammarTranslateInput').value = '';
    document.getElementById('grammarTranslateResult').classList.add('hidden');
    document.getElementById('grammarAnalysis').classList.add('hidden');
    document.getElementById('grammarVerbsFound').classList.add('hidden');
}

// Translate grammar text
async function translateGrammarText() {
    const input = document.getElementById('grammarTranslateInput').value.trim();

    if (!input) {
        alert('Please enter text to translate');
        return;
    }

    // Show result container
    document.getElementById('grammarTranslateResult').classList.remove('hidden');
    document.getElementById('grammarTranslateOutput').innerHTML = '<span class="text-gray-500">⏳ Translating...</span>';

    try {
        // Detect if it's Indonesian or English
        const isIndonesian = detectIndonesian(input);

        let translatedText = '';

        if (isIndonesian) {
            // Translate Indonesian to English
            const result = await translateToEnglish(input);
            if (result && result.translatedText) {
                translatedText = result.translatedText;

                // Display translation
                document.getElementById('grammarTranslateOutput').innerHTML = `
                    <div class="space-y-2">
                        <div>
                            <span class="font-semibold text-gray-700 dark:text-gray-300">Indonesian:</span>
                            <span class="text-gray-800 dark:text-gray-200">${input}</span>
                        </div>
                        <div>
                            <span class="font-semibold text-blue-700 dark:text-blue-300">English:</span>
                            <span class="text-blue-800 dark:text-blue-200">${translatedText}</span>
                        </div>
                    </div>
                `;

                // Extract and show verb forms
                const verbs = extractVerbForms(translatedText);
                if (verbs.length > 0) {
                    showGrammarVerbs(verbs);
                }
            } else {
                document.getElementById('grammarTranslateOutput').innerHTML = `
                    <span class="text-red-600">Failed to translate. Please try again.</span>
                `;
            }
        } else {
            // Translate English to Indonesian
            const result = await translateToIndonesian(input);
            if (result) {
                translatedText = result;

                // Display translation
                document.getElementById('grammarTranslateOutput').innerHTML = `
                    <div class="space-y-2">
                        <div>
                            <span class="font-semibold text-gray-700 dark:text-gray-300">English:</span>
                            <span class="text-gray-800 dark:text-gray-200">${input}</span>
                        </div>
                        <div>
                            <span class="font-semibold text-blue-700 dark:text-blue-300">Indonesian:</span>
                            <span class="text-blue-800 dark:text-blue-200">${translatedText}</span>
                        </div>
                    </div>
                `;

                // Extract and show verb forms from original English
                const verbs = extractVerbForms(input);
                if (verbs.length > 0) {
                    showGrammarVerbs(verbs);
                }
            } else {
                document.getElementById('grammarTranslateOutput').innerHTML = `
                    <span class="text-red-600">Failed to translate. Please try again.</span>
                `;
            }
        }
    } catch (error) {
        console.error('Translation error:', error);
        document.getElementById('grammarTranslateOutput').innerHTML = `
            <span class="text-red-600">Translation error occurred. Please try again.</span>
        `;
    }
}

// Translate English to Indonesian
async function translateToIndonesian(text) {
    try {
        // First check local dictionary
        const words = text.toLowerCase().split(/\s+/);
        const translations = [];

        // Simple word-by-word translation for basic sentences
        for (const word of words) {
            // Check verb meanings
            if (typeof verbMeaningsID !== 'undefined' && verbMeaningsID[word]) {
                translations.push(verbMeaningsID[word]);
            } else {
                // Check vocabulary
                const vocabItem = database.vocabulary.find(v => v.word === word);
                if (vocabItem) {
                    translations.push(vocabItem.meaning);
                } else {
                    // Keep original word if not found
                    translations.push(word);
                }
            }
        }

        // Join translations
        let translation = translations.join(' ');

        // Apply some basic grammar rules for Indonesian
        translation = translation
            .replace(/^i /i, 'saya ')
            .replace(/ i /gi, ' saya ')
            .replace(/^you /i, 'kamu ')
            .replace(/ you /gi, ' kamu ')
            .replace(/^he /i, 'dia ')
            .replace(/ he /gi, ' dia ')
            .replace(/^she /i, 'dia ')
            .replace(/ she /gi, ' dia ')
            .replace(/^we /i, 'kita ')
            .replace(/ we /gi, ' kita ')
            .replace(/^they /i, 'mereka ')
            .replace(/ they /gi, ' mereka ')
            .replace(/^am /i, 'adalah ')
            .replace(/ am /gi, ' adalah ')
            .replace(/^is /i, 'adalah ')
            .replace(/ is /gi, ' adalah ')
            .replace(/^are /i, 'adalah ')
            .replace(/ are /gi, ' adalah ')
            .replace(/^was /i, 'adalah ')
            .replace(/ was /gi, ' adalah ')
            .replace(/^were /i, 'adalah ')
            .replace(/ were /gi, ' adalah ')
            .replace(/^have /i, 'punya ')
            .replace(/ have /gi, ' punya ')
            .replace(/^has /i, 'punya ')
            .replace(/ has /gi, ' punya ')
            .replace(/^will /i, 'akan ')
            .replace(/ will /gi, ' akan ')
            .replace(/^can /i, 'bisa ')
            .replace(/ can /gi, ' bisa ')
            .replace(/^must /i, 'harus ')
            .replace(/ must /gi, ' harus ')
            .replace(/^should /i, 'seharusnya ')
            .replace(/ should /gi, ' seharusnya ')
            .replace(/^would /i, 'akan ')
            .replace(/ would /gi, ' akan ')
            .replace(/^could /i, 'bisa ')
            .replace(/ could /gi, ' bisa ')
            .replace(/^may /i, 'boleh ')
            .replace(/ may /gi, ' boleh ')
            .replace(/^might /i, 'mungkin ')
            .replace(/ might /gi, ' mungkin ')
            .replace(/^the /gi, '')
            .replace(/ the /gi, ' ')
            .replace(/^a /gi, '')
            .replace(/ a /gi, ' ')
            .replace(/^an /gi, '')
            .replace(/ an /gi, ' ');

        // Clean up extra spaces
        translation = translation.replace(/\s+/g, ' ').trim();

        return translation;
    } catch (error) {
        console.error('Translation to Indonesian error:', error);
        return null;
    }
}

// Analyze grammar
function analyzeGrammar() {
    const input = document.getElementById('grammarTranslateInput').value.trim();

    if (!input) {
        alert('Please enter text to analyze');
        return;
    }

    // Show analysis container
    document.getElementById('grammarAnalysis').classList.remove('hidden');
    const analysisOutput = document.getElementById('grammarAnalysisOutput');

    // Analyze tense
    const tenseAnalysis = analyzeTense(input);

    // Analyze sentence structure
    const structureAnalysis = analyzeStructure(input);

    // Display analysis
    analysisOutput.innerHTML = `
        <div class="space-y-2">
            <div class="text-gray-700 dark:text-gray-300">
                <span class="font-semibold">Tense:</span> ${tenseAnalysis}
            </div>
            <div class="text-gray-700 dark:text-gray-300">
                <span class="font-semibold">Structure:</span> ${structureAnalysis}
            </div>
            <div class="text-gray-700 dark:text-gray-300">
                <span class="font-semibold">Word Count:</span> ${input.split(/\s+/).length} words
            </div>
        </div>
    `;
}

// Analyze tense
function analyzeTense(text) {
    const lower = text.toLowerCase();

    // Check for various tenses
    if (/\b(will|shall|going to)\b/.test(lower)) {
        return 'Future Tense';
    } else if (/\b(have been|has been|had been)\b/.test(lower)) {
        return 'Perfect Continuous Tense';
    } else if (/\b(have|has|had)\s+\w+ed\b/.test(lower)) {
        return 'Perfect Tense';
    } else if (/\b(am|is|are|was|were)\s+\w+ing\b/.test(lower)) {
        return 'Continuous Tense';
    } else if (/\b(was|were|did|had)\b/.test(lower) || /\w+ed\b/.test(lower)) {
        return 'Past Tense';
    } else if (/\b(am|is|are|do|does)\b/.test(lower)) {
        return 'Present Tense';
    } else {
        return 'Simple Present/Base Form';
    }
}

// Analyze sentence structure
function analyzeStructure(text) {
    const lower = text.toLowerCase();

    if (text.includes('?')) {
        if (/^(what|where|when|why|who|how|which)\b/.test(lower)) {
            return 'WH-Question';
        } else if (/^(am|is|are|was|were|do|does|did|have|has|had|will|shall|can|could|may|might|should|would)\b/.test(lower)) {
            return 'Yes/No Question';
        } else {
            return 'Question';
        }
    } else if (text.includes('!')) {
        return 'Exclamatory Sentence';
    } else if (/^(please|kindly)\b/.test(lower) || /\b(please|kindly)$/.test(lower)) {
        return 'Polite Request';
    } else if (/^(don't|do not|never|no)\b/.test(lower)) {
        return 'Negative Statement';
    } else if (/\b(if|when|while|because|although|since|unless)\b/.test(lower)) {
        return 'Complex Sentence (with subordinate clause)';
    } else if (/\b(and|but|or|so|yet)\b/.test(lower)) {
        return 'Compound Sentence';
    } else {
        return 'Simple Statement';
    }
}

// Show grammar verbs
function showGrammarVerbs(verbs) {
    const verbsContainer = document.getElementById('grammarVerbsFound');
    const verbsOutput = document.getElementById('grammarVerbsOutput');

    verbsContainer.classList.remove('hidden');

    verbsOutput.innerHTML = verbs.map(verb => `
        <div class="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200 rounded-lg text-sm">
            <span class="font-semibold">${verb.v1}</span> → ${verb.v2} → ${verb.v3}
            <span class="text-xs opacity-75">(${verb.type})</span>
        </div>
    `).join('');
}