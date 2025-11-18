/**
 * Enhanced Text-to-Speech Service
 * Uses Web Speech API (speechSynthesis) for Hindi and English TTS
 * Includes language detection for automatic language selection
 */

class TextToSpeechService {
    constructor() {
        this.synth = window.speechSynthesis;
        this.voices = [];
        this.isSupported = 'speechSynthesis' in window;
        this.currentUtterance = null;

        // Load voices when they become available
        this.loadVoices();

        // Reload voices when they change (some browsers load voices asynchronously)
        if (this.synth.onvoiceschanged !== undefined) {
            this.synth.onvoiceschanged = () => this.loadVoices();
        }
    }

    /**
     * Load available voices
     */
    loadVoices() {
        this.voices = this.synth.getVoices();
        console.log('📢 Loaded', this.voices.length, 'voices');
    }

    /**
     * Detect language from text
     * Returns 'hi' for Hindi, 'en' for English
     * @param {string} text - Text to analyze
     * @returns {string} Language code
     */
    detectLanguage(text) {
        // Hindi Unicode range: 0900-097F (Devanagari)
        const hindiChars = text.match(/[\u0900-\u097F]/g);
        // eslint-disable-next-line no-misleading-character-class
        const totalChars = text.replace(/[^a-zA-Z\u0900-\u097F]/g, '').length;
        
        if (!totalChars) return 'en'; // Default to English if no letters
        
        const hindiRatio = hindiChars ? hindiChars.length / totalChars : 0;
        
        // If more than 30% Hindi characters, consider it Hindi
        return hindiRatio > 0.3 ? 'hi' : 'en';
    }

    /**
     * Get the best available voice for a given language
     * Enhanced selection for better quality voices
     * @param {string} languageCode - Language code ('hi' or 'en')
     * @returns {Object} Voice object
     */
    getVoiceForLanguage(languageCode) {
        if (!this.voices.length) {
            this.loadVoices();
        }

        // Language priority mapping with quality preferences
        const languagePriority = {
            'en': ['en-IN', 'en-GB', 'en-US', 'en'], // Prefer Indian/British for less robotic sound
            'hi': ['hi-IN', 'hi'],
            'bn': ['bn-IN', 'bn-BD', 'bn'],
            'te': ['te-IN', 'te'],
            'mr': ['mr-IN', 'mr'],
            'ta': ['ta-IN', 'ta'],
            'gu': ['gu-IN', 'gu'],
            'kn': ['kn-IN', 'kn'],
            'ml': ['ml-IN', 'ml'],
            'pa': ['pa-IN', 'pa'],
            'or': ['or-IN', 'or'],
            'as': ['as-IN', 'as'],
            'ur': ['ur-PK', 'ur-IN', 'ur']
        };

        const preferredLangs = languagePriority[languageCode] || ['en-IN', 'en'];

        // Try to find the best matching voice with preference for better quality
        for (const lang of preferredLangs) {
            // First try to find Google or Microsoft voices (usually better quality)
            const premiumVoice = this.voices.find(v =>
                v.lang.toLowerCase().startsWith(lang.toLowerCase()) &&
                (v.name.toLowerCase().includes('google') || 
                 v.name.toLowerCase().includes('microsoft') ||
                 v.name.toLowerCase().includes('neural') ||
                 v.localService === false) // Online voices are usually better
            );
            if (premiumVoice) {
                console.log('🗣️  Selected premium voice:', premiumVoice.name, premiumVoice.lang);
                return premiumVoice;
            }
            
            // Then try any voice for this language
            const voice = this.voices.find(v =>
                v.lang.toLowerCase().startsWith(lang.toLowerCase())
            );
            if (voice) {
                console.log('🗣️  Selected voice:', voice.name, voice.lang);
                return voice;
            }
        }

        // Fallback to any voice that starts with the language code
        const fallbackVoice = this.voices.find(v =>
            v.lang.toLowerCase().startsWith(languageCode.toLowerCase())
        );

        if (fallbackVoice) {
            console.log('🗣️  Fallback voice:', fallbackVoice.name);
            return fallbackVoice;
        }

        // Final fallback to English
        const englishVoice = this.voices.find(v => v.lang.toLowerCase().startsWith('en'));
        console.log('🗣️  Default English voice');
        return englishVoice || this.voices[0];
    }

    /**
     * Speak the given text with automatic language detection
     * @param {string} text - Text to speak
     * @param {Object} options - Options (language, rate, pitch, volume, autoDetect)
     * @returns {Promise} Promise that resolves when speech ends
     */
    speak(text, options = {}) {
        return new Promise((resolve, reject) => {
            if (!this.isSupported) {
                reject(new Error('Text-to-speech is not supported in this browser'));
                return;
            }

            if (!text || text.trim() === '') {
                reject(new Error('No text provided'));
                return;
            }

            // Stop any current speech
            this.stop();

            try {
                const utterance = new SpeechSynthesisUtterance(text);
                this.currentUtterance = utterance;

                // Determine language
                let languageCode = options.language || 'en';
                
                // Auto-detect language if enabled (default: true)
                if (options.autoDetect !== false) {
                    const detectedLang = this.detectLanguage(text);
                    console.log('🔍 Detected language:', detectedLang);
                    languageCode = detectedLang;
                }

                // Get the appropriate voice
                const voice = this.getVoiceForLanguage(languageCode);
                if (voice) {
                    utterance.voice = voice;
                    utterance.lang = voice.lang;
                } else {
                    // Set language even if no specific voice is found
                    const languageMap = {
                        'en': 'en-IN',
                        'hi': 'hi-IN',
                        'bn': 'bn-IN',
                        'te': 'te-IN',
                        'mr': 'mr-IN',
                        'ta': 'ta-IN',
                        'gu': 'gu-IN',
                        'kn': 'kn-IN',
                        'ml': 'ml-IN',
                        'pa': 'pa-IN',
                        'or': 'or-IN',
                        'as': 'as-IN',
                        'ur': 'ur-PK'
                    };
                    utterance.lang = languageMap[languageCode] || 'en-IN';
                }

                // Set speech parameters - Enhanced settings for better quality
                // For Hindi, use slower rate and natural pitch
                // For English, use moderate rate with slightly lower pitch for less robotic sound
                const isHindiLang = languageCode === 'hi' || utterance.lang.startsWith('hi');
                
                utterance.rate = options.rate || (isHindiLang ? 0.85 : 0.88); // Slightly slower for more natural sound
                utterance.pitch = options.pitch || (isHindiLang ? 1.0 : 0.95); // Slightly lower pitch for English
                utterance.volume = options.volume || 1;

                // Event handlers
                utterance.onend = () => {
                    console.log('🔇 Speech ended');
                    this.currentUtterance = null;
                    resolve();
                };

                utterance.onerror = (event) => {
                    console.error('Speech error:', event.error);
                    this.currentUtterance = null;
                    // Don't reject for interruption - it's expected behavior when manually stopped
                    if (event.error === 'interrupted' || event.error === 'canceled') {
                        resolve();
                    } else {
                        reject(new Error(`Speech synthesis error: ${event.error}`));
                    }
                };

                utterance.onstart = () => {
                    console.log('🔊 Speech started');
                };

                // Start speaking
                this.synth.speak(utterance);

            } catch (error) {
                console.error('Speak error:', error);
                reject(error);
            }
        });
    }

    /**
     * Speak with specified language (no auto-detection)
     * @param {string} text - Text to speak
     * @param {string} languageCode - Language code ('hi', 'en', etc.)
     * @param {Object} options - Additional options
     * @returns {Promise}
     */
    speakInLanguage(text, languageCode = 'en', options = {}) {
        return this.speak(text, {
            ...options,
            language: languageCode,
            autoDetect: false
        });
    }

    /**
     * Stop current speech
     */
    stop() {
        if (this.synth.speaking) {
            this.synth.cancel();
        }
        this.currentUtterance = null;
    }

    /**
     * Check if currently speaking
     * @returns {boolean}
     */
    isSpeaking() {
        return this.synth.speaking;
    }

    /**
     * Pause current speech
     */
    pause() {
        if (this.synth.speaking) {
            this.synth.pause();
        }
    }

    /**
     * Resume paused speech
     */
    resume() {
        if (this.synth.paused) {
            this.synth.resume();
        }
    }

    /**
     * Get available voices for a language
     * @param {string} languageCode - Language code
     * @returns {Array} Array of voice objects
     */
    getAvailableVoices(languageCode) {
        if (!this.voices.length) {
            this.loadVoices();
        }

        return this.voices.filter(voice =>
            voice.lang.toLowerCase().startsWith(languageCode.toLowerCase())
        );
    }

    /**
     * Check if TTS is supported
     * @returns {boolean}
     */
    isTextToSpeechSupported() {
        return this.isSupported;
    }

    /**
     * Get all available voices
     * @returns {Array}
     */
    getAllVoices() {
        if (!this.voices.length) {
            this.loadVoices();
        }
        return this.voices;
    }
}

// Create and export singleton instance
const ttsService = new TextToSpeechService();

export default ttsService;
