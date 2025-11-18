/**
 * VoiceAssistant Component
 * Full-featured voice assistant interface for farmers
 * Supports Hindi, English, and Hinglish
 * Features: STT, TTS, farming Q&A, stock management
 */

import { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { 
    FaMicrophone, 
    FaMicrophoneSlash, 
    FaPaperPlane, 
    FaRobot, 
    FaUser, 
    FaVolumeUp, 
    FaStop,
    FaBox,
    FaSpinner 
} from 'react-icons/fa';
import useVoiceRecorder from '../hooks/useVoiceRecorder';
import ttsService from '../utils/ttsService';
import axiosInstance from '../utils/axiosConfig';

const VoiceAssistant = () => {
    // State
    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [error, setError] = useState(null);
    
    const messagesEndRef = useRef(null);
    
    // Get current language from Redux
    const { currentLanguage } = useSelector((state) => state.language);
    
    // Map language codes to speech recognition codes
    const langToSpeechCode = {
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
    
    const speechLanguage = langToSpeechCode[currentLanguage] || 'hi-IN';
    
    // Voice recorder hook
    const {
        isListening,
        transcript,
        interimTranscript,
        isSupported,
        startListening,
        stopListening,
        resetTranscript
    } = useVoiceRecorder({
        language: speechLanguage,
        continuous: true,
        interimResults: true,
        onResult: (text, type) => {
            if (type === 'final') {
                setInputText(text);
            }
        },
        onEnd: (text) => {
            if (text && text.trim()) {
                setInputText(text);
            }
        },
        onError: (err) => {
            setError(err);
        }
    });
    
    // Auto-scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);
    
    // Update input when transcript changes
    useEffect(() => {
        if (transcript) {
            setInputText(transcript);
        }
    }, [transcript]);
    
    // Handle voice recording toggle
    const handleVoiceToggle = () => {
        if (isListening) {
            stopListening();
        } else {
            // Stop speaking before recording
            if (isSpeaking) {
                ttsService.stop();
                setIsSpeaking(false);
            }
            resetTranscript();
            setInputText('');
            startListening();
        }
    };
    
    // Send message to backend
    const sendMessage = async (text) => {
        if (!text || !text.trim()) return;
        
        const userMessage = {
            id: Date.now(),
            type: 'user',
            text: text.trim(),
            timestamp: new Date()
        };
        
        setMessages(prev => [...prev, userMessage]);
        setInputText('');
        setError(null);
        setIsProcessing(true);
        
        // Stop listening if active
        if (isListening) {
            stopListening();
        }
        
        try {
            // Call backend API
            const response = await axiosInstance.post('/api/assistant', {
                text: text.trim()
            });
            
            if (response.data.success) {
                const aiResponse = response.data.response;
                
                const aiMessage = {
                    id: Date.now() + 1,
                    type: 'assistant',
                    text: aiResponse,
                    timestamp: new Date()
                };
                
                setMessages(prev => [...prev, aiMessage]);
                
                // Speak the response
                speakResponse(aiResponse);
            } else {
                throw new Error(response.data.error || 'Failed to get response');
            }
            
        } catch (err) {
            console.error('Error sending message:', err);
            const errorMsg = err.response?.data?.error || err.message || 'Failed to send message';
            setError(errorMsg);
            
            const errorMessage = {
                id: Date.now() + 1,
                type: 'error',
                text: errorMsg,
                timestamp: new Date()
            };
            
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsProcessing(false);
        }
    };
    
    // Speak AI response
    const speakResponse = async (text) => {
        try {
            setIsSpeaking(true);
            await ttsService.speak(text, { autoDetect: true });
            setIsSpeaking(false);
        } catch (err) {
            console.error('TTS error:', err);
            setIsSpeaking(false);
        }
    };
    
    // Handle form submit
    const handleSubmit = (e) => {
        e.preventDefault();
        if (inputText.trim() && !isProcessing) {
            sendMessage(inputText);
        }
    };
    
    // Stop speaking
    const handleStopSpeaking = () => {
        ttsService.stop();
        setIsSpeaking(false);
    };
    
    // Sample queries based on language
    const sampleQueries = currentLanguage === 'hi' ? [
        '50 kilo urea add kar do',
        'stock dikhao',
        'gehun ke liye kaun sa fertilizer best hai?',
        'aam mein keet se kaise bachein?'
    ] : [
        'Add 50 kg urea',
        'Show my stock',
        'Which fertilizer is best for wheat?',
        'How to protect mango from pests?'
    ];
    
    return (
        <div className="flex flex-col h-full bg-gradient-to-b from-green-50 to-white">
            {/* Header */}
            <div className="bg-green-600 text-white p-4 shadow-md">
                <div className="flex items-center justify-between max-w-4xl mx-auto">
                    <div className="flex items-center space-x-2">
                        <FaRobot className="text-2xl" />
                        <h1 className="text-xl font-bold">
                            {currentLanguage === 'hi' ? 'कृषि सहायक' : 'Farming Assistant'}
                        </h1>
                    </div>
                    <div className="text-sm">
                        {isSupported ? '🎤 Voice Ready' : '⚠️ Voice Not Supported'}
                    </div>
                </div>
            </div>
            
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                <div className="max-w-4xl mx-auto">
                    {/* Welcome message */}
                    {messages.length === 0 && (
                        <div className="text-center py-8">
                            <FaRobot className="text-6xl text-green-500 mx-auto mb-4" />
                            <h2 className="text-2xl font-bold text-gray-800 mb-2">
                                {currentLanguage === 'hi' ? 'नमस्ते किसान जी!' : 'Hello Farmer!'}
                            </h2>
                            <p className="text-gray-600 mb-6">
                                {currentLanguage === 'hi' 
                                    ? 'मैं आपकी खेती में मदद करूंगा। आप मुझसे सवाल पूछ सकते हैं या स्टॉक मैनेज कर सकते हैं।'
                                    : 'I can help you with farming questions and stock management.'}
                            </p>
                            
                            {/* Sample queries */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-w-2xl mx-auto">
                                {sampleQueries.map((query, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => sendMessage(query)}
                                        className="p-3 bg-white border border-green-200 rounded-lg hover:bg-green-50 text-sm text-left transition-colors"
                                    >
                                        💡 {query}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                    
                    {/* Chat messages */}
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div
                                className={`flex items-start space-x-2 max-w-2xl ${
                                    msg.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                                }`}
                            >
                                {/* Avatar */}
                                <div
                                    className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                                        msg.type === 'user'
                                            ? 'bg-blue-500'
                                            : msg.type === 'error'
                                            ? 'bg-red-500'
                                            : 'bg-green-500'
                                    }`}
                                >
                                    {msg.type === 'user' ? (
                                        <FaUser className="text-white text-sm" />
                                    ) : msg.type === 'error' ? (
                                        <span className="text-white text-sm">!</span>
                                    ) : (
                                        <FaRobot className="text-white text-sm" />
                                    )}
                                </div>
                                
                                {/* Message bubble */}
                                <div
                                    className={`px-4 py-2 rounded-lg ${
                                        msg.type === 'user'
                                            ? 'bg-blue-500 text-white'
                                            : msg.type === 'error'
                                            ? 'bg-red-100 text-red-800 border border-red-300'
                                            : 'bg-white border border-gray-200 text-gray-800'
                                    }`}
                                >
                                    <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                                    <p className="text-xs opacity-70 mt-1">
                                        {new Date(msg.timestamp).toLocaleTimeString()}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                    
                    {/* Processing indicator */}
                    {isProcessing && (
                        <div className="flex justify-start">
                            <div className="flex items-center space-x-2 bg-white border border-gray-200 rounded-lg px-4 py-2">
                                <FaSpinner className="animate-spin text-green-500" />
                                <span className="text-sm text-gray-600">
                                    {currentLanguage === 'hi' ? 'सोच रहा हूं...' : 'Thinking...'}
                                </span>
                            </div>
                        </div>
                    )}
                    
                    <div ref={messagesEndRef} />
                </div>
            </div>
            
            {/* Error display */}
            {error && (
                <div className="bg-red-100 border border-red-300 text-red-800 px-4 py-2 text-sm">
                    ⚠️ {error}
                </div>
            )}
            
            {/* Speaking indicator */}
            {isSpeaking && (
                <div className="bg-green-100 border border-green-300 px-4 py-2">
                    <div className="flex items-center justify-between max-w-4xl mx-auto">
                        <div className="flex items-center space-x-2 text-green-800 text-sm">
                            <FaVolumeUp className="animate-pulse" />
                            <span>{currentLanguage === 'hi' ? 'बोल रहा हूं...' : 'Speaking...'}</span>
                        </div>
                        <button
                            onClick={handleStopSpeaking}
                            className="px-3 py-1 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600 transition-colors flex items-center space-x-1"
                        >
                            <FaStop />
                            <span>{currentLanguage === 'hi' ? 'रोकें' : 'Stop'}</span>
                        </button>
                    </div>
                </div>
            )}
            
            {/* Input area */}
            <div className="border-t bg-white p-4">
                <div className="max-w-4xl mx-auto">
                    <form onSubmit={handleSubmit} className="flex space-x-2">
                        {/* Voice button */}
                        <button
                            type="button"
                            onClick={handleVoiceToggle}
                            disabled={!isSupported || isProcessing}
                            className={`flex-shrink-0 p-4 rounded-lg transition-all ${
                                isListening
                                    ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse'
                                    : 'bg-green-500 hover:bg-green-600 text-white'
                            } disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                            {isListening ? (
                                <FaMicrophoneSlash className="text-xl" />
                            ) : (
                                <FaMicrophone className="text-xl" />
                            )}
                        </button>
                        
                        {/* Text input */}
                        <div className="flex-1 relative">
                            <input
                                type="text"
                                value={isListening ? (inputText || interimTranscript) : inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                placeholder={
                                    currentLanguage === 'hi'
                                        ? 'अपना सवाल पूछें या कमांड दें...'
                                        : 'Ask a question or give a command...'
                                }
                                disabled={isProcessing}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100"
                            />
                            {isListening && (
                                <div className="absolute right-3 top-3 text-red-500 text-sm animate-pulse">
                                    🎤 {currentLanguage === 'hi' ? 'सुन रहा हूं...' : 'Listening...'}
                                </div>
                            )}
                        </div>
                        
                        {/* Send button */}
                        <button
                            type="submit"
                            disabled={!inputText.trim() || isProcessing}
                            className="flex-shrink-0 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                        >
                            {isProcessing ? (
                                <FaSpinner className="animate-spin" />
                            ) : (
                                <FaPaperPlane />
                            )}
                        </button>
                    </form>
                    
                    {/* Quick actions */}
                    <div className="mt-2 flex space-x-2 text-xs text-gray-600">
                        <button
                            onClick={() => sendMessage(currentLanguage === 'hi' ? 'stock dikhao' : 'show stock')}
                            className="flex items-center space-x-1 px-2 py-1 bg-gray-100 rounded hover:bg-gray-200"
                        >
                            <FaBox />
                            <span>{currentLanguage === 'hi' ? 'स्टॉक देखें' : 'View Stock'}</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VoiceAssistant;
