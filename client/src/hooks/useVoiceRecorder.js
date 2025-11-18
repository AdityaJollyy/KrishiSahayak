/**
 * useVoiceRecorder Hook
 * Custom React hook for voice recording using Web Speech API (webkitSpeechRecognition)
 * Supports Hindi and English speech-to-text
 */

import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Voice Recorder Hook
 * @param {Object} options - Configuration options
 * @param {string} options.language - Language code ('hi-IN' for Hindi, 'en-IN' for English)
 * @param {boolean} options.continuous - Whether to continue listening after pause
 * @param {boolean} options.interimResults - Whether to return interim results
 * @param {Function} options.onResult - Callback when speech is recognized
 * @param {Function} options.onError - Callback on error
 * @param {Function} options.onStart - Callback when recording starts
 * @param {Function} options.onEnd - Callback when recording ends
 * @returns {Object} Voice recorder controls and state
 */
const useVoiceRecorder = ({
    language = 'hi-IN',
    continuous = true,
    interimResults = true,
    onResult = null,
    onError = null,
    onStart = null,
    onEnd = null
} = {}) => {
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [interimTranscript, setInterimTranscript] = useState('');
    const [isSupported, setIsSupported] = useState(false);
    const [error, setError] = useState(null);
    
    const recognitionRef = useRef(null);
    const finalTranscriptRef = useRef('');
    const onResultRef = useRef(onResult);
    const onErrorRef = useRef(onError);
    const onStartRef = useRef(onStart);
    const onEndRef = useRef(onEnd);

    // Keep refs updated
    useEffect(() => {
        onResultRef.current = onResult;
        onErrorRef.current = onError;
        onStartRef.current = onStart;
        onEndRef.current = onEnd;
    }, [onResult, onError, onStart, onEnd]);

    // Initialize speech recognition on mount
    useEffect(() => {
        console.log('🔧 Initializing speech recognition with language:', language);
        
        // Check if webkitSpeechRecognition is available
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (!SpeechRecognition) {
            console.error('❌ Speech recognition not supported in this browser');
            setIsSupported(false);
            return;
        }

        setIsSupported(true);

        // Create recognition instance
        const recognition = new SpeechRecognition();
        recognition.continuous = continuous;
        recognition.interimResults = interimResults;
        recognition.lang = language;
        recognition.maxAlternatives = 1;

        console.log('✅ Speech recognition configured:', {
            language: recognition.lang,
            continuous: recognition.continuous,
            interimResults: recognition.interimResults
        });

        // Event handlers
        recognition.onstart = () => {
            console.log('🎤 Voice recording started, listening for', language);
            setIsListening(true);
            setError(null);
            if (onStartRef.current) onStartRef.current();
        };

        recognition.onresult = (event) => {
            console.log('📢 Speech recognition result event:', event);
            let interimText = '';
            let finalText = '';

            // Process all results
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const result = event.results[i];
                const text = result[0].transcript;

                console.log(`Result ${i}: "${text}", isFinal: ${result.isFinal}, confidence: ${result[0].confidence}`);

                if (result.isFinal) {
                    finalText += text + ' ';
                } else {
                    interimText += text;
                }
            }

            // Update transcripts
            if (finalText) {
                finalTranscriptRef.current += finalText;
                const finalTranscriptText = finalTranscriptRef.current.trim();
                setTranscript(finalTranscriptText);
                console.log('🎯 Final transcript:', finalTranscriptText);
                if (onResultRef.current) onResultRef.current(finalTranscriptText, 'final');
            }

            if (interimText) {
                const fullInterimText = finalTranscriptRef.current + interimText;
                setInterimTranscript(fullInterimText);
                console.log('📝 Interim transcript:', fullInterimText);
                if (onResultRef.current) onResultRef.current(fullInterimText, 'interim');
            }
        };

        recognition.onerror = (event) => {
            console.error('❌ Speech recognition error:', event.error, event);
            const errorMessage = getErrorMessage(event.error);
            setError(errorMessage);
            setIsListening(false);
            if (onErrorRef.current) onErrorRef.current(errorMessage);
        };

        recognition.onend = () => {
            console.log('🎤 Voice recording ended, final text:', finalTranscriptRef.current.trim());
            setIsListening(false);
            if (onEndRef.current) onEndRef.current(finalTranscriptRef.current.trim());
        };

        recognitionRef.current = recognition;

        // Cleanup
        return () => {
            console.log('🧹 Cleaning up speech recognition');
            if (recognitionRef.current) {
                try {
                    recognitionRef.current.abort();
                } catch (err) {
                    console.error('Error aborting recognition:', err);
                }
            }
        };
    }, [language, continuous, interimResults]);

    // Helper function to get user-friendly error messages
    const getErrorMessage = (errorCode) => {
        switch (errorCode) {
            case 'no-speech':
                return 'No speech detected. Please try again.';
            case 'audio-capture':
                return 'Microphone not available. Please check permissions.';
            case 'not-allowed':
                return 'Microphone permission denied. Please allow microphone access.';
            case 'network':
                return 'Network error. Please check your connection.';
            default:
                return `Speech recognition error: ${errorCode}`;
        }
    };

    // Start recording
    const startListening = useCallback(() => {
        console.log('🔴 startListening called, isSupported:', isSupported, 'isListening:', isListening);
        
        if (!isSupported) {
            const msg = 'Speech recognition is not supported in this browser. Please use Chrome.';
            console.error(msg);
            setError(msg);
            if (onErrorRef.current) onErrorRef.current(msg);
            return;
        }

        if (!recognitionRef.current) {
            console.error('❌ Recognition ref is null');
            setError('Speech recognition not initialized');
            return;
        }

        if (isListening) {
            console.warn('⚠️ Already listening, ignoring start request');
            return;
        }

        try {
            // Reset transcripts
            console.log('🔄 Resetting transcripts');
            finalTranscriptRef.current = '';
            setTranscript('');
            setInterimTranscript('');
            setError(null);
            
            console.log('▶️ Starting speech recognition...');
            recognitionRef.current.start();
        } catch (err) {
            console.error('❌ Error starting recognition:', err);
            
            // If already started, try to stop and restart
            if (err.message && err.message.includes('already started')) {
                console.log('🔄 Recognition already started, stopping and restarting...');
                try {
                    recognitionRef.current.stop();
                    setTimeout(() => {
                        finalTranscriptRef.current = '';
                        setTranscript('');
                        setInterimTranscript('');
                        recognitionRef.current.start();
                    }, 100);
                } catch (restartErr) {
                    console.error('❌ Error restarting:', restartErr);
                    setError('Failed to start recording. Please try again.');
                }
            } else {
                setError('Failed to start recording. Please try again.');
            }
        }
    }, [isSupported, isListening]);

    // Stop recording
    const stopListening = useCallback(() => {
        console.log('🛑 stopListening called, isListening:', isListening);
        
        if (isListening && recognitionRef.current) {
            try {
                console.log('⏹️ Stopping speech recognition...');
                recognitionRef.current.stop();
            } catch (err) {
                console.error('❌ Error stopping recognition:', err);
            }
        } else {
            console.warn('⚠️ Not listening or recognition ref is null');
        }
    }, [isListening]);

    // Toggle recording
    const toggleListening = useCallback(() => {
        if (isListening) {
            stopListening();
        } else {
            startListening();
        }
    }, [isListening, startListening, stopListening]);

    // Reset transcript
    const resetTranscript = useCallback(() => {
        finalTranscriptRef.current = '';
        setTranscript('');
        setInterimTranscript('');
        setError(null);
    }, []);

    // Change language
    const changeLanguage = useCallback((newLanguage) => {
        if (recognitionRef.current) {
            const wasListening = isListening;
            if (wasListening) {
                recognitionRef.current.stop();
            }
            recognitionRef.current.lang = newLanguage;
            if (wasListening) {
                setTimeout(() => {
                    recognitionRef.current.start();
                }, 100);
            }
        }
    }, [isListening]);

    return {
        // State
        isListening,
        transcript,
        interimTranscript,
        isSupported,
        error,
        
        // Controls
        startListening,
        stopListening,
        toggleListening,
        resetTranscript,
        changeLanguage
    };
};

export default useVoiceRecorder;
