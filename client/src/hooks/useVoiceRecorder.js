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

    // Initialize speech recognition on mount
    useEffect(() => {
        // Check if webkitSpeechRecognition is available
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (!SpeechRecognition) {
            console.error('Speech recognition not supported in this browser');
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

        // Event handlers
        recognition.onstart = () => {
            console.log('🎤 Voice recording started');
            setIsListening(true);
            setError(null);
            if (onStart) onStart();
        };

        recognition.onresult = (event) => {
            let interimText = '';
            let finalText = '';

            // Process all results
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const result = event.results[i];
                const text = result[0].transcript;

                if (result.isFinal) {
                    finalText += text + ' ';
                } else {
                    interimText += text;
                }
            }

            // Update transcripts
            if (finalText) {
                finalTranscriptRef.current += finalText;
                setTranscript(finalTranscriptRef.current.trim());
                if (onResult) onResult(finalTranscriptRef.current.trim(), 'final');
            }

            if (interimText) {
                setInterimTranscript(interimText);
                if (onResult) onResult(interimText, 'interim');
            }
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            const errorMessage = getErrorMessage(event.error);
            setError(errorMessage);
            setIsListening(false);
            if (onError) onError(errorMessage);
        };

        recognition.onend = () => {
            console.log('🎤 Voice recording ended');
            setIsListening(false);
            if (onEnd) onEnd(finalTranscriptRef.current.trim());
        };

        recognitionRef.current = recognition;

        // Cleanup
        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.abort();
            }
        };
    }, [language, continuous, interimResults, onResult, onError, onStart, onEnd]);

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
        if (!isSupported) {
            const msg = 'Speech recognition is not supported in this browser. Please use Chrome.';
            setError(msg);
            if (onError) onError(msg);
            return;
        }

        if (!isListening && recognitionRef.current) {
            try {
                // Reset transcripts
                finalTranscriptRef.current = '';
                setTranscript('');
                setInterimTranscript('');
                setError(null);
                
                recognitionRef.current.start();
            } catch (err) {
                console.error('Error starting recognition:', err);
                setError('Failed to start recording. Please try again.');
            }
        }
    }, [isSupported, isListening, onError]);

    // Stop recording
    const stopListening = useCallback(() => {
        if (isListening && recognitionRef.current) {
            try {
                recognitionRef.current.stop();
            } catch (err) {
                console.error('Error stopping recognition:', err);
            }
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
