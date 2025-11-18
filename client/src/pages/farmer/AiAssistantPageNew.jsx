/**
 * Enhanced AI Assistant Page
 * Integrates the new voice assistant with stock management
 * Uses global language settings and modern voice features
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
    FaSpinner,
    FaLeaf,
    FaLightbulb
} from 'react-icons/fa';
import useVoiceRecorder from '../../hooks/useVoiceRecorder';
import ttsService from '../../utils/ttsService';
import axiosInstance from '../../utils/axiosConfig';

const AiAssistantPage = () => {
    
    // State
    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [error, setError] = useState(null);
    
    const messagesEndRef = useRef(null);
    
    // Get current language from Redux (global language settings)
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
        error: voiceError,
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
    
    // Sample queries based on language
    const sampleQueries = {
        hi: [
            { text: '50 kilo urea add kar do', category: 'स्टॉक प्रबंधन' },
            { text: 'stock dikhao', category: 'स्टॉक प्रबंधन' },
            { text: 'gehun ke liye kaun sa fertilizer best hai?', category: 'खेती सलाह' },
            { text: 'aam mein keet se kaise bachein?', category: 'कीट नियंत्रण' }
        ],
        en: [
            { text: 'Add 50 kg urea', category: 'Stock Management' },
            { text: 'Show my stock', category: 'Stock Management' },
            { text: 'Which fertilizer is best for wheat?', category: 'Farming Advice' },
            { text: 'How to protect mango from pests?', category: 'Pest Control' }
        ]
    };
    
    const currentSamples = sampleQueries[currentLanguage] || sampleQueries['en'];
    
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
            // Call backend API with language preference
            const response = await axiosInstance.post('/api/assistant', {
                text: text.trim(),
                language: currentLanguage === 'hi' ? 'hi' : 'en' // Send 'hi' or 'en', use 'en' for other languages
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
    
    // Get welcome message based on language
    const getWelcomeMessage = () => {
        const messages = {
            hi: {
                title: 'नमस्ते किसान जी!',
                subtitle: 'मैं आपकी खेती में मदद करूंगा। आप मुझसे सवाल पूछ सकते हैं या स्टॉक मैनेज कर सकते हैं।'
            },
            en: {
                title: 'Hello Farmer!',
                subtitle: 'I can help you with farming questions and stock management.'
            },
            bn: {
                title: 'হ্যালো কৃষক!',
                subtitle: 'আমি কৃষি প্রশ্ন এবং স্টক ম্যানেজমেন্টে আপনাকে সাহায্য করতে পারি।'
            }
        };
        return messages[currentLanguage] || messages['en'];
    };
    
    const welcome = getWelcomeMessage();
    
    return (
        <div className="flex flex-col h-screen bg-gradient-to-b from-green-50 to-white">
            {/* Header */}
            <div className="bg-green-600 text-white p-4 shadow-md">
                <div className="flex items-center justify-between max-w-6xl mx-auto">
                    <div className="flex items-center space-x-3">
                        <FaRobot className="text-2xl" />
                        <div>
                            <h1 className="text-xl font-bold">
                                {currentLanguage === 'hi' ? 'कृषि सहायक' : currentLanguage === 'bn' ? 'কৃষি সহায়ক' : 'AI Farming Assistant'}
                            </h1>
                            <p className="text-xs text-green-100">
                                {isSupported ? '🎤 Voice Ready' : '⚠️ Voice Not Supported'}
                            </p>
                        </div>
                    </div>
                    <div className="text-sm">
                        <span className="bg-green-500 px-3 py-1 rounded-full">
                            {currentLanguage.toUpperCase()}
                        </span>
                    </div>
                </div>
            </div>
            
            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                <div className="max-w-6xl mx-auto">
                    {/* Welcome message */}
                    {messages.length === 0 && (
                        <div className="text-center py-12">
                            <FaRobot className="text-6xl text-green-500 mx-auto mb-4 animate-bounce" />
                            <h2 className="text-2xl font-bold text-gray-800 mb-2">
                                {welcome.title}
                            </h2>
                            <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
                                {welcome.subtitle}
                            </p>
                            
                            {/* Sample queries */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-3xl mx-auto">
                                {currentSamples.map((query, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => sendMessage(query.text)}
                                        className="p-4 bg-white border-2 border-green-200 rounded-xl hover:bg-green-50 hover:border-green-400 text-left transition-all shadow-sm hover:shadow-md group"
                                    >
                                        <div className="flex items-start space-x-3">
                                            <FaLightbulb className="text-yellow-500 mt-1 flex-shrink-0 group-hover:scale-110 transition-transform" />
                                            <div className="flex-1">
                                                <div className="text-xs text-green-600 font-medium mb-1">
                                                    {query.category}
                                                </div>
                                                <div className="text-sm text-gray-700">
                                                    {query.text}
                                                </div>
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                    
                    {/* Chat messages */}
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}
                        >
                            <div
                                className={`flex items-start space-x-2 max-w-3xl ${
                                    msg.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                                }`}
                            >
                                {/* Avatar */}
                                <div
                                    className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center shadow-md ${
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
                                        <span className="text-white text-sm font-bold">!</span>
                                    ) : (
                                        <FaRobot className="text-white text-sm" />
                                    )}
                                </div>
                                
                                {/* Message bubble */}
                                <div
                                    className={`px-4 py-3 rounded-2xl shadow-md ${
                                        msg.type === 'user'
                                            ? 'bg-blue-500 text-white rounded-br-sm'
                                            : msg.type === 'error'
                                            ? 'bg-red-100 text-red-800 border-2 border-red-300 rounded-bl-sm'
                                            : 'bg-white border-2 border-gray-200 text-gray-800 rounded-bl-sm'
                                    }`}
                                >
                                    <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                                    <p className={`text-xs mt-2 ${msg.type === 'user' ? 'text-blue-100' : 'text-gray-400'}`}>
                                        {new Date(msg.timestamp).toLocaleTimeString([], {
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                    
                    {/* Processing indicator */}
                    {isProcessing && (
                        <div className="flex justify-start animate-fadeIn">
                            <div className="flex items-center space-x-3 bg-white border-2 border-gray-200 rounded-2xl px-5 py-3 shadow-md">
                                <FaSpinner className="animate-spin text-green-500 text-lg" />
                                <span className="text-sm text-gray-600 font-medium">
                                    {currentLanguage === 'hi' ? 'सोच रहा हूं...' : currentLanguage === 'bn' ? 'চিন্তা করছি...' : 'Thinking...'}
                                </span>
                            </div>
                        </div>
                    )}
                    
                    <div ref={messagesEndRef} />
                </div>
            </div>
            
            {/* Error display */}
            {error && voiceError && (
                <div className="bg-red-100 border-t-2 border-red-300 text-red-800 px-4 py-3 text-sm flex items-center justify-between">
                    <span>⚠️ {error || voiceError}</span>
                    <button onClick={() => setError(null)} className="text-red-600 hover:text-red-800 font-bold">
                        ✕
                    </button>
                </div>
            )}
            
            {/* Speaking indicator */}
            {isSpeaking && (
                <div className="bg-green-100 border-t-2 border-green-300 px-4 py-3">
                    <div className="flex items-center justify-between max-w-6xl mx-auto">
                        <div className="flex items-center space-x-3 text-green-800 text-sm font-medium">
                            <FaVolumeUp className="animate-pulse text-lg" />
                            <span>{currentLanguage === 'hi' ? 'बोल रहा हूं...' : currentLanguage === 'bn' ? 'বলছি...' : 'Speaking...'}</span>
                        </div>
                        <button
                            onClick={handleStopSpeaking}
                            className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600 transition-colors flex items-center space-x-2 shadow-md"
                        >
                            <FaStop />
                            <span>{currentLanguage === 'hi' ? 'रोकें' : currentLanguage === 'bn' ? 'থামান' : 'Stop'}</span>
                        </button>
                    </div>
                </div>
            )}
            
            {/* Input area */}
            <div className="border-t-2 bg-white p-4 shadow-lg">
                <div className="max-w-6xl mx-auto">
                    <form onSubmit={handleSubmit} className="flex space-x-3">
                        {/* Voice button */}
                        <button
                            type="button"
                            onClick={handleVoiceToggle}
                            disabled={!isSupported || isProcessing}
                            className={`flex-shrink-0 p-4 rounded-xl transition-all shadow-md ${
                                isListening
                                    ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse scale-110'
                                    : 'bg-green-500 hover:bg-green-600 text-white hover:scale-105'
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
                                value={inputText || interimTranscript}
                                onChange={(e) => setInputText(e.target.value)}
                                placeholder={
                                    currentLanguage === 'hi'
                                        ? 'अपना सवाल पूछें या कमांड दें...'
                                        : currentLanguage === 'bn'
                                        ? 'আপনার প্রশ্ন জিজ্ঞাসা করুন...'
                                        : 'Ask a question or give a command...'
                                }
                                disabled={isProcessing}
                                className="w-full px-5 py-4 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent disabled:bg-gray-100 text-base shadow-sm"
                            />
                            {isListening && (
                                <div className="absolute right-4 top-4 flex items-center space-x-2 text-red-500 text-sm animate-pulse font-medium">
                                    <span className="w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
                                    <span>🎤 {currentLanguage === 'hi' ? 'सुन रहा हूं...' : currentLanguage === 'bn' ? 'শুনছি...' : 'Listening...'}</span>
                                </div>
                            )}
                        </div>
                        
                        {/* Send button */}
                        <button
                            type="submit"
                            disabled={!inputText.trim() || isProcessing}
                            className="flex-shrink-0 px-6 py-4 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 shadow-md hover:scale-105"
                        >
                            {isProcessing ? (
                                <FaSpinner className="animate-spin text-lg" />
                            ) : (
                                <FaPaperPlane className="text-lg" />
                            )}
                        </button>
                    </form>
                    
                    {/* Quick actions */}
                    <div className="mt-3 flex flex-wrap gap-2 text-xs">
                        <button
                            onClick={() => sendMessage(currentLanguage === 'hi' ? 'stock dikhao' : currentLanguage === 'bn' ? 'স্টক দেখান' : 'show stock')}
                            className="flex items-center space-x-1 px-3 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors border border-gray-300"
                        >
                            <FaBox className="text-green-600" />
                            <span>{currentLanguage === 'hi' ? 'स्टॉक देखें' : currentLanguage === 'bn' ? 'স্টক দেখুন' : 'View Stock'}</span>
                        </button>
                        
                        <button
                            onClick={() => setMessages([])}
                            className="flex items-center space-x-1 px-3 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors border border-gray-300"
                        >
                            <span>🗑️</span>
                            <span>{currentLanguage === 'hi' ? 'साफ करें' : currentLanguage === 'bn' ? 'পরিষ্কার করুন' : 'Clear Chat'}</span>
                        </button>
                        
                        <div className="flex items-center space-x-1 px-3 py-2 bg-green-50 rounded-lg border border-green-200 text-green-700">
                            <FaLeaf className="text-green-600" />
                            <span>{messages.length} {currentLanguage === 'hi' ? 'संदेश' : currentLanguage === 'bn' ? 'বার্তা' : 'messages'}</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <style>{`
                @keyframes fadeIn {
                    from {
                        opacity: 0;
                        transform: translateY(10px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                
                .animate-fadeIn {
                    animation: fadeIn 0.3s ease-out;
                }
            `}</style>
        </div>
    );
};

export default AiAssistantPage;
