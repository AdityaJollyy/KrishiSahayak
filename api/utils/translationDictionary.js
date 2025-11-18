/**
 * English to Hindi Translation Dictionary
 * Used for translating product names, units, and farming terms
 * 
 * To add new translations:
 * 1. Add the English word (lowercase) as key
 * 2. Add the Hindi translation (Devanagari) as value
 * 3. The system will automatically use it
 */

const translationDictionary = {
    // ========== VEGETABLES ==========
    'tomato': 'टमाटर',
    'potato': 'आलू',
    'onion': 'प्याज',
    'garlic': 'लहसुन',
    'ginger': 'अदरक',
    'chili': 'मिर्च',
    'chilli': 'मिर्च',
    'pepper': 'शिमला मिर्च',
    'bell pepper': 'शिमला मिर्च',
    'carrot': 'गाजर',
    'cabbage': 'पत्ता गोभी',
    'cauliflower': 'फूल गोभी',
    'brinjal': 'बैंगन',
    'eggplant': 'बैंगन',
    'okra': 'भिंडी',
    'lady finger': 'भिंडी',
    'spinach': 'पालक',
    'cucumber': 'खीरा',
    'pumpkin': 'कद्दू',
    'bitter gourd': 'करेला',
    'bottle gourd': 'लौकी',
    'ridge gourd': 'तोरी',
    'radish': 'मूली',
    'beetroot': 'चुकंदर',
    'turnip': 'शलजम',
    'beans': 'बीन्स',
    'green beans': 'हरी बीन्स',
    'peas': 'मटर',
    'green peas': 'हरी मटर',
    'coriander': 'धनिया',
    'mint': 'पुदीना',
    'fenugreek': 'मेथी',
    
    // ========== FRUITS ==========
    'mango': 'आम',
    'mangoes': 'आम',
    'banana': 'केला',
    'bananas': 'केले',
    'apple': 'सेब',
    'apples': 'सेब',
    'orange': 'संतरा',
    'oranges': 'संतरे',
    'grapes': 'अंगूर',
    'papaya': 'पपीता',
    'guava': 'अमरूद',
    'watermelon': 'तरबूज',
    'pomegranate': 'अनार',
    'lemon': 'नींबू',
    'lime': 'नींबू',
    'sweet lime': 'मौसमी',
    'pineapple': 'अनानास',
    'coconut': 'नारियल',
    'jackfruit': 'कटहल',
    'litchi': 'लीची',
    'custard apple': 'सीताफल',
    'dragon fruit': 'ड्रैगन फ्रूट',
    'strawberry': 'स्ट्रॉबेरी',
    
    // ========== GRAINS & CEREALS ==========
    'wheat': 'गेहूं',
    'rice': 'चावल',
    'corn': 'मक्का',
    'maize': 'मक्का',
    'barley': 'जौ',
    'millet': 'बाजरा',
    'bajra': 'बाजरा',
    'sorghum': 'ज्वार',
    'jowar': 'ज्वार',
    'ragi': 'रागी',
    'finger millet': 'रागी',
    'oats': 'जई',
    
    // ========== PULSES & LEGUMES ==========
    'lentil': 'दाल',
    'lentils': 'दालें',
    'chickpea': 'चना',
    'gram': 'चना',
    'pigeon pea': 'अरहर',
    'arhar': 'अरहर',
    'tur': 'तूर',
    'moong': 'मूंग',
    'mung': 'मूंग',
    'green gram': 'मूंग',
    'urad': 'उड़द',
    'black gram': 'उड़द',
    'masoor': 'मसूर',
    'red lentil': 'मसूर',
    'kidney beans': 'राजमा',
    'rajma': 'राजमा',
    'black beans': 'काली दाल',
    'soybean': 'सोयाबीन',
    
    // ========== CASH CROPS ==========
    'sugarcane': 'गन्ना',
    'cotton': 'कपास',
    'jute': 'जूट',
    'tobacco': 'तंबाकू',
    'tea': 'चाय',
    'coffee': 'कॉफी',
    'rubber': 'रबर',
    
    // ========== SPICES ==========
    'turmeric': 'हल्दी',
    'cumin': 'जीरा',
    'coriander seeds': 'धनिया',
    'mustard': 'सरसों',
    'black pepper': 'काली मिर्च',
    'cardamom': 'इलायची',
    'cinnamon': 'दालचीनी',
    'clove': 'लौंग',
    'fennel': 'सौंफ',
    'fenugreek seeds': 'मेथी दाना',
    
    // ========== UNITS ==========
    'kg': 'किलो',
    'kgs': 'किलो',
    'kilogram': 'किलोग्राम',
    'kilograms': 'किलोग्राम',
    'gram': 'ग्राम',
    'grams': 'ग्राम',
    'quintal': 'क्विंटल',
    'quintals': 'क्विंटल',
    'ton': 'टन',
    'tons': 'टन',
    'tonne': 'टन',
    'tonnes': 'टन',
    'liter': 'लीटर',
    'litre': 'लीटर',
    'liters': 'लीटर',
    'litres': 'लीटर',
    'milliliter': 'मिलीलीटर',
    'millilitre': 'मिलीलीटर',
    'bag': 'बोरी',
    'bags': 'बोरियां',
    'sack': 'बोरा',
    'sacks': 'बोरे',
    'packet': 'पैकेट',
    'packets': 'पैकेट',
    'box': 'डिब्बा',
    'boxes': 'डिब्बे',
    'piece': 'पीस',
    'pieces': 'पीस',
    'dozen': 'दर्जन',
    'acre': 'एकड़',
    'acres': 'एकड़',
    'hectare': 'हेक्टेयर',
    'hectares': 'हेक्टेयर',
    
    // ========== FARMING INPUTS ==========
    'fertilizer': 'उर्वरक',
    'fertilizers': 'उर्वरक',
    'manure': 'खाद',
    'compost': 'कंपोस्ट',
    'organic manure': 'जैविक खाद',
    'seed': 'बीज',
    'seeds': 'बीज',
    'seedling': 'पौधा',
    'seedlings': 'पौधे',
    'sapling': 'पौधा',
    'saplings': 'पौधे',
    
    // Specific Fertilizers
    'urea': 'यूरिया',
    'dap': 'डीएपी',
    'phosphate': 'फॉस्फेट',
    'potash': 'पोटाश',
    'nitrogen': 'नाइट्रोजन',
    'npk': 'एनपीके',
    
    // ========== PESTICIDES & CHEMICALS ==========
    'pesticide': 'कीटनाशक',
    'pesticides': 'कीटनाशक',
    'insecticide': 'कीटनाशक',
    'insecticides': 'कीटनाशक',
    'fungicide': 'फफूंदनाशक',
    'fungicides': 'फफूंदनाशक',
    'herbicide': 'खरपतवारनाशी',
    'herbicides': 'खरपतवारनाशी',
    'weedicide': 'खरपतवारनाशी',
    'weedicides': 'खरपतवारनाशी',
    
    // ========== FARMING TERMS ==========
    'stock': 'स्टॉक',
    'inventory': 'भंडार',
    'product': 'उत्पाद',
    'products': 'उत्पाद',
    'crop': 'फसल',
    'crops': 'फसलें',
    'harvest': 'फसल कटाई',
    'yield': 'उपज',
    'farm': 'खेत',
    'field': 'खेत',
    'land': 'जमीन',
    'soil': 'मिट्टी',
    'water': 'पानी',
    'irrigation': 'सिंचाई',
    'rain': 'बारिश',
    'season': 'मौसम',
    'kharif': 'खरीफ',
    'rabi': 'रबी',
    'zaid': 'जायद',
    'sowing': 'बुवाई',
    'planting': 'रोपण',
    'transplanting': 'रोपाई',
    'weeding': 'निराई',
    'pruning': 'छंटाई',
    
    // ========== PESTS & DISEASES ==========
    'pest': 'कीट',
    'pests': 'कीट',
    'insect': 'कीड़ा',
    'insects': 'कीड़े',
    'disease': 'रोग',
    'diseases': 'रोग',
    'fungus': 'फफूंद',
    'fungi': 'फफूंद',
    'virus': 'वायरस',
    'bacteria': 'बैक्टीरिया',
    'weed': 'खरपतवार',
    'weeds': 'खरपतवार',
    'aphid': 'माहू',
    'aphids': 'माहू',
    'caterpillar': 'इल्ली',
    'caterpillars': 'इल्लियां',
    'beetle': 'भृंग',
    'locust': 'टिड्डी',
    'locusts': 'टिड्डियां',
    
    // ========== EQUIPMENT & TOOLS ==========
    'tractor': 'ट्रैक्टर',
    'plough': 'हल',
    'plow': 'हल',
    'spade': 'कुदाल',
    'hoe': 'खुरपी',
    'sickle': 'हंसिया',
    'sprayer': 'स्प्रेयर',
    'pump': 'पंप',
    'drip irrigation': 'ड्रिप सिंचाई',
    'sprinkler': 'स्प्रिंकलर',
    
    // ========== GENERAL TERMS ==========
    'farmer': 'किसान',
    'farming': 'खेती',
    'agriculture': 'कृषि',
    'organic': 'जैविक',
    'natural': 'प्राकृतिक',
    'chemical': 'रासायनिक',
    'price': 'मूल्य',
    'cost': 'लागत',
    'profit': 'लाभ',
    'loss': 'हानि',
    'market': 'बाजार',
    'sale': 'बिक्री',
    'purchase': 'खरीद',
    'quality': 'गुणवत्ता',
    'quantity': 'मात्रा',
    'fresh': 'ताजा',
    'ripe': 'पका हुआ',
    'unripe': 'कच्चा',
    'spoiled': 'खराब',
    'damaged': 'क्षतिग्रस्त',
    
    // ========== WEATHER & CLIMATE ==========
    'weather': 'मौसम',
    'climate': 'जलवायु',
    'temperature': 'तापमान',
    'humidity': 'आर्द्रता',
    'wind': 'हवा',
    'storm': 'तूफान',
    'drought': 'सूखा',
    'flood': 'बाढ़',
    'frost': 'पाला',
    
    // ========== COLORS ==========
    'green': 'हरा',
    'red': 'लाल',
    'yellow': 'पीला',
    'white': 'सफेद',
    'black': 'काला',
    'brown': 'भूरा',
    
    // ========== ACTIONS ==========
    'add': 'जोड़ें',
    'update': 'अपडेट करें',
    'remove': 'हटाएं',
    'delete': 'मिटाएं',
    'show': 'दिखाएं',
    'display': 'प्रदर्शित करें',
    'check': 'जांचें',
    'verify': 'सत्यापित करें',
    'increase': 'बढ़ाएं',
    'decrease': 'घटाएं',
    'set': 'सेट करें',
    'change': 'बदलें',
};

/**
 * Translate text from English to Hindi
 * @param {string} text - Text to translate
 * @param {string} targetLanguage - Target language ('hi' for Hindi)
 * @returns {string} Translated text
 */
function translateToHindi(text, targetLanguage = 'hi') {
    if (targetLanguage !== 'hi' || !text) {
        return text;
    }
    
    let translatedText = text;
    
    // Sort keys by length (longest first) to handle multi-word phrases
    const sortedKeys = Object.keys(translationDictionary).sort((a, b) => b.length - a.length);
    
    // Replace each English word with Hindi equivalent
    sortedKeys.forEach(englishWord => {
        const hindiWord = translationDictionary[englishWord];
        // Use word boundaries to match whole words only
        const regex = new RegExp(`\\b${englishWord}\\b`, 'gi');
        translatedText = translatedText.replace(regex, hindiWord);
    });
    
    return translatedText;
}

/**
 * Get Hindi translation for a specific English word
 * @param {string} englishWord - English word to translate
 * @returns {string} Hindi translation or original word if not found
 */
function getHindiWord(englishWord) {
    if (!englishWord) return '';
    const word = englishWord.toLowerCase().trim();
    return translationDictionary[word] || englishWord;
}

/**
 * Check if a word exists in dictionary
 * @param {string} word - Word to check
 * @returns {boolean} True if word exists in dictionary
 */
function hasTranslation(word) {
    if (!word) return false;
    return translationDictionary.hasOwnProperty(word.toLowerCase().trim());
}

/**
 * Get all available translations
 * @returns {Object} Complete translation dictionary
 */
function getAllTranslations() {
    return { ...translationDictionary };
}

/**
 * Add new translation to dictionary (runtime)
 * @param {string} englishWord - English word
 * @param {string} hindiWord - Hindi translation
 */
function addTranslation(englishWord, hindiWord) {
    if (englishWord && hindiWord) {
        translationDictionary[englishWord.toLowerCase().trim()] = hindiWord.trim();
    }
}

module.exports = {
    translationDictionary,
    translateToHindi,
    getHindiWord,
    hasTranslation,
    getAllTranslations,
    addTranslation
};
