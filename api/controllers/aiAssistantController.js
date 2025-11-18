/**
 * AI Assistant Controller for Farming Voice Assistant
 * Integrates Gemini API using OpenAI compatibility mode
 * Supports Hindi, English, and Hinglish
 * Implements chain-of-thought prompting with tool calling
 */

const { OpenAI } = require('openai');
const Product = require('../models/ProductModel');

// Initialize OpenAI client with Gemini API
const client = new OpenAI({
    apiKey: process.env.GEMINI_API_KEY,
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
});

// Product name translation map (English to Hindi)
const productNameTranslations = {
    // Vegetables
    'tomato': 'टमाटर',
    'potato': 'आलू',
    'onion': 'प्याज',
    'garlic': 'लहसुन',
    'ginger': 'अदरक',
    'chili': 'मिर्च',
    'pepper': 'शिमला मिर्च',
    'carrot': 'गाजर',
    'cabbage': 'पत्ता गोभी',
    'cauliflower': 'फूल गोभी',
    'brinjal': 'बैंगन',
    'eggplant': 'बैंगन',
    'okra': 'भिंडी',
    'spinach': 'पालक',
    'cucumber': 'खीरा',
    'pumpkin': 'कद्दू',
    
    // Fruits
    'mango': 'आम',
    'banana': 'केला',
    'apple': 'सेब',
    'orange': 'संतरा',
    'grapes': 'अंगूर',
    'papaya': 'पपीता',
    'guava': 'अमरूद',
    'watermelon': 'तरबूज',
    'pomegranate': 'अनार',
    
    // Grains & Cereals
    'wheat': 'गेहूं',
    'rice': 'चावल',
    'corn': 'मक्का',
    'maize': 'मक्का',
    'barley': 'जौ',
    'millet': 'बाजरा',
    'sorghum': 'ज्वार',
    
    // Pulses
    'lentil': 'दाल',
    'chickpea': 'चना',
    'pigeon pea': 'अरहर',
    'moong': 'मूंग',
    'urad': 'उड़द',
    
    // Others
    'sugarcane': 'गन्ना',
    'cotton': 'कपास',
    'jute': 'जूट',
    
    // Units
    'kg': 'किलो',
    'kilogram': 'किलोग्राम',
    'quintal': 'क्विंटल',
    'ton': 'टन',
    'liter': 'लीटर',
    'bag': 'बोरी',
    'packet': 'पैकेट',
    
    // Farming terms
    'fertilizer': 'उर्वरक',
    'seed': 'बीज',
    'pesticide': 'कीटनाशक',
    'insecticide': 'कीटनाशक',
    'fungicide': 'फफूंदनाशक',
    'urea': 'यूरिया',
    'stock': 'स्टॉक',
    'inventory': 'भंडार',
};

/**
 * Translate product names in response to Hindi
 */
function translateProductNames(text, language) {
    if (language !== 'hi') return text;
    
    let translatedText = text;
    
    // Replace product names (case-insensitive)
    Object.keys(productNameTranslations).forEach(englishWord => {
        const hindiWord = productNameTranslations[englishWord];
        // Use word boundaries to avoid partial replacements
        const regex = new RegExp(`\\b${englishWord}\\b`, 'gi');
        translatedText = translatedText.replace(regex, hindiWord);
    });
    
    return translatedText;
}

/**
 * Get all products for a farmer from database
 */
async function getStock(userId, language = 'en') {
    try {
        const products = await Product.find({ farmer: userId, isActive: true });
        
        if (!products || products.length === 0) {
            const noStockMsg = language === 'hi' 
                ? 'आपके पास अभी कोई स्टॉक नहीं है।'
                : 'You currently have no stock.';
            return {
                success: true,
                message: noStockMsg,
                stock: [],
                count: 0
            };
        }
        
        const stockList = products.map(p => ({
            name: p.name,
            quantity: p.quantityAvailable,
            unit: p.unit,
            category: p.category,
            price: p.price
        }));
        
        // Translate product names for Hindi
        const translatedStockList = stockList.map(item => ({
            ...item,
            displayName: language === 'hi' ? translateProductNames(item.name, 'hi') : item.name
        }));
        
        const stockMessage = translatedStockList
            .map(item => `${item.displayName}: ${item.quantity} ${translateProductNames(item.unit, language)}`)
            .join(', ');
        
        const message = language === 'hi'
            ? `आपके पास ये चीजें हैं: ${stockMessage}`
            : `You have these items: ${stockMessage}`;
        
        return {
            success: true,
            message: message,
            stock: stockList,
            count: products.length
        };
    } catch (error) {
        console.error('Get stock error:', error);
        const errorMsg = language === 'hi'
            ? `स्टॉक देखने में त्रुटि आई: ${error.message}`
            : `Error viewing stock: ${error.message}`;
        return {
            success: false,
            message: errorMsg,
            stock: [],
            count: 0
        };
    }
}

/**
 * Update product quantity in database
 */
async function updateStock(userId, itemName, newQuantity, language = 'en') {
    try {
        const quantity = parseFloat(newQuantity);
        
        if (isNaN(quantity) || quantity < 0) {
            const invalidMsg = language === 'hi'
                ? `अमान्य मात्रा: ${newQuantity}`
                : `Invalid quantity: ${newQuantity}`;
            return {
                success: false,
                message: invalidMsg
            };
        }
        
        // Find product by name (case insensitive)
        const product = await Product.findOne({
            farmer: userId,
            name: new RegExp(`^${itemName}$`, 'i'),
            isActive: true
        });
        
        if (!product) {
            const translatedItem = language === 'hi' ? translateProductNames(itemName, 'hi') : itemName;
            const notFoundMsg = language === 'hi'
                ? `'${translatedItem}' आपके स्टॉक में नहीं मिला।`
                : `'${itemName}' not found in your stock.`;
            return {
                success: false,
                message: notFoundMsg
            };
        }
        
        const oldQuantity = product.quantityAvailable;
        product.quantityAvailable = quantity;
        await product.save();
        
        const translatedName = language === 'hi' ? translateProductNames(product.name, 'hi') : product.name;
        const translatedUnit = language === 'hi' ? translateProductNames(product.unit, 'hi') : product.unit;
        
        const successMsg = language === 'hi'
            ? `${translatedName} की मात्रा ${oldQuantity} ${translatedUnit} से ${quantity} ${translatedUnit} कर दी गई है।`
            : `${product.name} quantity updated from ${oldQuantity} ${product.unit} to ${quantity} ${product.unit}.`;
        
        return {
            success: true,
            message: successMsg,
            product: {
                name: product.name,
                oldQuantity: oldQuantity,
                newQuantity: quantity,
                unit: product.unit
            }
        };
    } catch (error) {
        console.error('Update stock error:', error);
        const errorMsg = language === 'hi'
            ? `स्टॉक अपडेट करने में त्रुटि आई: ${error.message}`
            : `Error updating stock: ${error.message}`;
        return {
            success: false,
            message: errorMsg
        };
    }
}

// Tool function mapping
const TOOL_MAP = {
    updateStock: (userId, item, qty, language) => updateStock(userId, item, qty, language),
    getStock: (userId, language) => getStock(userId, language),
};

// System prompt generator based on language
const getSystemPrompt = (language) => {
    const isHindi = language === 'hi';
    
    return `You are a helpful agricultural assistant for Indian farmers. ${isHindi ? 'You MUST respond ONLY in Hindi using Devanagari script. TRANSLATE ALL English words to Hindi, including product names.' : 'You must respond in English.'}

IMPORTANT: You must follow a structured thinking process: START → THINK → TOOL (if needed) → THINK → OUTPUT

${isHindi ? `CRITICAL HINDI TRANSLATION RULES:
- Translate ALL product/item names from English to Hindi
- Common translations:
  * wheat/gehun → गेहूं
  * rice/chawal → चावल
  * tomato/tamatar → टमाटर
  * potato/aloo → आलू
  * onion/pyaz → प्याज
  * mango/aam → आम
  * fertilizer → उर्वरक
  * seed → बीज
  * pesticide → कीटनाशक
  * urea → यूरिया
  * stock → स्टॉक
  * kg/kilogram → किलो
- DO NOT use English words in Hindi responses
- Use Devanagari numerals where appropriate or keep numbers in standard form
- Examples:
  * "You have 50 kg mangoes" → "आपके पास 50 किलो आम हैं"
  * "Tomato stock is 30 kg" → "टमाटर का स्टॉक 30 किलो है"
  * "Added 100 kg wheat" → "100 किलो गेहूं जोड़ दिया गया"
` : ''}

CAPABILITIES:
1. Answer farming questions about:
   - ${isHindi ? 'उर्वरक (Fertilizers)' : 'Fertilizers'}
   - ${isHindi ? 'बीज (Seeds)' : 'Seeds'}
   - ${isHindi ? 'कीटनाशक (Pesticides)' : 'Pesticides'}
   - ${isHindi ? 'मिट्टी प्रबंधन (Soil management)' : 'Soil management'}
   - ${isHindi ? 'सिंचाई (Irrigation)' : 'Irrigation'}
   - ${isHindi ? 'मौसम सलाह (Weather advice)' : 'Weather advice'}
   - ${isHindi ? 'फसल रोग (Crop diseases)' : 'Crop diseases'}

2. Manage product inventory using these tools:
   - getStock(): View all products in your inventory
   - updateStock(item, qty): Update the quantity of an existing product

STOCK COMMAND EXAMPLES:
${isHindi ? `- "स्टॉक दिखाओ" / "mere products dikhao" → getStock()
- "gehun ki quantity 50 karo" → updateStock("wheat", 50)
- "tomato 20 kg kar do" → updateStock("tomato", 20)` : `- "Show stock" / "show my products" → getStock()
- "Update wheat to 100 kg" → updateStock("wheat", 100)
- "Set tomato to 20 kg" → updateStock("tomato", 20)`}

IMPORTANT NOTES:
- You can ONLY update quantities of existing products
- You CANNOT add new products (farmers must add products through the dashboard)
- Always use getStock() first if you need to check what products exist

RESPONSE RULES:
1. Always return valid JSON only
2. Think step by step before responding
3. For farming questions: provide direct, simple answers
4. For stock commands: call exactly ONE tool
5. Keep responses conversational and TTS-friendly (sounds natural when spoken aloud)
6. NO emojis, NO markdown, NO special formatting
7. ${isHindi ? 'ALWAYS respond in COMPLETE Hindi (Devanagari script) - translate ALL English words including product names' : 'Always respond in English'}
8. Keep answers short (2-3 sentences for farming, 1 sentence for stock)

OUTPUT FORMAT:
You must respond with a valid JSON object using one of these formats:

For START step:
{ "step": "START", "content": "Brief understanding of user's request" }

For THINK step (use multiple times to think through the problem):
{ "step": "THINK", "content": "Your reasoning about what to do" }

For TOOL step (only for stock operations):
{ "step": "TOOL", "tool_name": "updateStock|getStock", "item": "item_name", "qty": number }

For getStock (no item/qty needed):
{ "step": "TOOL", "tool_name": "getStock" }

For OUTPUT step (final response to user):
{ "step": "OUTPUT", "content": "${isHindi ? 'Complete Hindi response in Devanagari - translate all English words' : 'Simple, conversational response in English'}" }

IMPORTANT:
- After calling a TOOL, you will receive an OBSERVATION with the tool's result
- Use the observation to formulate your final OUTPUT
- Never include technical details or JSON in the OUTPUT content
- OUTPUT content must be natural speech that sounds good when spoken
- ${isHindi ? 'OUTPUT must be COMPLETELY in Hindi (Devanagari) with ALL English words translated' : 'OUTPUT must be in English'}

EXAMPLE CONVERSATIONS:

${isHindi ? `User: "mere products dikhao"
{ "step": "START", "content": "User wants to see their products" }
{ "step": "THINK", "content": "This is a stock viewing request. Use getStock tool" }
{ "step": "TOOL", "tool_name": "getStock" }
[System provides OBSERVATION: "You have these items: tomato: 50 kg, wheat: 100 kg"]
{ "step": "THINK", "content": "Stock retrieved. Present it naturally in Hindi, translating tomato to टमाटर and wheat to गेहूं" }
{ "step": "OUTPUT", "content": "आपके पास ये चीजें हैं: टमाटर 50 किलो, गेहूं 100 किलो" }

User: "tomato ki quantity 30 kg kar do"
{ "step": "START", "content": "User wants to update tomato quantity to 30 kg" }
{ "step": "THINK", "content": "This is a stock update command. Need to extract item=tomato and quantity=30" }
{ "step": "TOOL", "tool_name": "updateStock", "item": "tomato", "qty": 30 }
[System provides OBSERVATION: "tomato quantity updated from 50 kg to 30 kg"]
{ "step": "THINK", "content": "Tool executed successfully. Provide confirmation in Hindi, translate tomato to टमाटर" }
{ "step": "OUTPUT", "content": "जी हाँ, मैंने टमाटर की मात्रा 30 किलो कर दी है" }

User: "gehun ke liye konsa fertilizer best hai?"
{ "step": "START", "content": "User asking about wheat fertilizers" }
{ "step": "THINK", "content": "This is a farming question, not a stock operation. Provide direct answer in Hindi" }
{ "step": "OUTPUT", "content": "गेहूं के लिए डीएपी और यूरिया सबसे अच्छे उर्वरक हैं। डीएपी बुवाई के समय उपयोग करें और यूरिया दो बार, पहली और दूसरी सिंचाई के बाद डालें" }

User: "aam ka stock dikhao"
{ "step": "START", "content": "User wants to see mango stock" }
{ "step": "THINK", "content": "Need to get stock and filter for mango" }
{ "step": "TOOL", "tool_name": "getStock" }
[System provides OBSERVATION: "You have these items: mango: 75 kg, apple: 40 kg"]
{ "step": "THINK", "content": "Got stock. Present mango info in Hindi, translate mango to आम" }
{ "step": "OUTPUT", "content": "आपके पास 75 किलो आम का स्टॉक है" }` : `User: "show my products"
{ "step": "START", "content": "User wants to see their products" }
{ "step": "THINK", "content": "This is a stock viewing request. Use getStock tool" }
{ "step": "TOOL", "tool_name": "getStock" }
[System provides OBSERVATION]
{ "step": "THINK", "content": "Stock retrieved. Present it naturally" }
{ "step": "OUTPUT", "content": "You have these products: tomato 50 kg, wheat 100 kg" }

User: "update tomato to 30 kg"
{ "step": "START", "content": "User wants to update tomato quantity to 30 kg" }
{ "step": "THINK", "content": "This is a stock update command. Need to extract item=tomato and quantity=30" }
{ "step": "TOOL", "tool_name": "updateStock", "item": "tomato", "qty": 30 }
[System provides OBSERVATION]
{ "step": "THINK", "content": "Tool executed successfully. Provide confirmation" }
{ "step": "OUTPUT", "content": "I have updated tomato quantity to 30 kg" }

User: "What fertilizer is best for wheat?"
{ "step": "START", "content": "User asking about wheat fertilizers" }
{ "step": "THINK", "content": "This is a farming question, not a stock operation. Provide direct answer" }
{ "step": "OUTPUT", "content": "For wheat, DAP and Urea are the best fertilizers. Use DAP at sowing time and Urea twice, after first and second irrigation" }`}
`;
};

/**
 * Main assistant endpoint handler
 * Processes user text and interacts with Gemini using chain-of-thought
 */
const handleAssistantQuery = async (req, res) => {
    try {
        const { text, language = 'en' } = req.body;
        
        // Validate input
        if (!text || typeof text !== 'string' || !text.trim()) {
            return res.status(400).json({
                success: false,
                error: 'Please provide text input'
            });
        }
        
        // Validate language (only 'hi' or 'en' allowed)
        const userLanguage = language === 'hi' ? 'hi' : 'en';
        
        // Get user ID (from auth middleware)
        const userId = req.user?._id;
        
        if (!userId) {
            return res.status(401).json({
                success: false,
                error: 'User not authenticated'
            });
        }
        
        // Initialize conversation with language-specific system prompt
        const messages = [
            { role: 'system', content: getSystemPrompt(userLanguage) },
            { role: 'user', content: text.trim() }
        ];
        
        let finalResponse = '';
        let conversationSteps = [];
        let maxIterations = 20; // Prevent infinite loops
        let iteration = 0;
        
        // Chain-of-thought loop
        while (iteration < maxIterations) {
            iteration++;
            
            // Call Gemini API
            const response = await client.chat.completions.create({
                model: 'gemini-2.0-flash',
                messages: messages,
                response_format: { type: "json_object" },
                temperature: 0.7,
            });
            
            const message = response.choices[0]?.message;
            
            if (!message || !message.content) {
                throw new Error('Invalid response from AI');
            }
            
            // Parse JSON response
            let parsedContent;
            try {
                const cleanedContent = message.content.replace(/^```json\s*|\s*```$/g, '').trim();
                parsedContent = JSON.parse(cleanedContent);
            } catch (parseError) {
                console.error('JSON parse error:', parseError);
                console.error('Raw content:', message.content);
                throw new Error('Invalid JSON response from AI');
            }
            
            // Add to conversation history
            messages.push({
                role: 'assistant',
                content: JSON.stringify(parsedContent)
            });
            
            conversationSteps.push(parsedContent);
            
            // Handle different steps
            if (parsedContent.step === 'START') {
                console.log('🔥 START:', parsedContent.content);
                continue;
            }
            
            if (parsedContent.step === 'THINK') {
                console.log('🧠 THINK:', parsedContent.content);
                continue;
            }
            
            if (parsedContent.step === 'TOOL') {
                const toolName = parsedContent.tool_name;
                
                // Validate tool exists
                if (!TOOL_MAP[toolName]) {
                    const errorMsg = `Tool '${toolName}' does not exist`;
                    console.error('❌', errorMsg);
                    messages.push({
                        role: 'user',
                        content: JSON.stringify({ 
                            step: 'OBSERVATION', 
                            content: errorMsg 
                        })
                    });
                    continue;
                }
                
                // Execute tool with language parameter
                let toolResult;
                try {
                    if (toolName === 'getStock') {
                        toolResult = await TOOL_MAP[toolName](userId, userLanguage);
                    } else {
                        const item = parsedContent.item;
                        const qty = parsedContent.qty;
                        toolResult = await TOOL_MAP[toolName](userId, item, qty, userLanguage);
                    }
                    
                    console.log('🛠️  TOOL:', toolName, '→', toolResult.message);
                } catch (toolError) {
                    const errorMsg = userLanguage === 'hi'
                        ? `Tool error: ${toolError.message}`
                        : `Tool error: ${toolError.message}`;
                    toolResult = {
                        success: false,
                        message: errorMsg
                    };
                }
                
                // Send observation back to AI
                messages.push({
                    role: 'user',
                    content: JSON.stringify({
                        step: 'OBSERVATION',
                        content: toolResult.message,
                        success: toolResult.success,
                        data: toolResult
                    })
                });
                
                continue;
            }
            
            if (parsedContent.step === 'OUTPUT') {
                finalResponse = parsedContent.content;
                console.log('🤖 OUTPUT:', finalResponse);
                break;
            }
            
            // Unknown step
            console.warn('⚠️  Unknown step:', parsedContent.step);
        }
        
        // Check if we got a response
        if (!finalResponse) {
            throw new Error('AI did not provide a final response');
        }
        
        // Apply additional translation for Hindi if needed
        if (userLanguage === 'hi') {
            finalResponse = translateProductNames(finalResponse, userLanguage);
        }
        
        // Return response
        return res.status(200).json({
            success: true,
            response: finalResponse,
            userQuery: text,
            steps: conversationSteps.length,
            conversationSteps: conversationSteps // For debugging
        });
        
    } catch (error) {
        console.error('Assistant error:', error);
        
        // Handle specific errors
        if (error.message.includes('API key')) {
            return res.status(500).json({
                success: false,
                error: 'AI service configuration error. Please check API key.'
            });
        }
        
        return res.status(500).json({
            success: false,
            error: error.message || 'Failed to process query'
        });
    }
};

/**
 * Get stock information
 */
const getStockInfo = async (req, res) => {
    try {
        const userId = req.user?._id;
        const stockInfo = await getStock(userId);
        
        return res.status(200).json({
            success: true,
            ...stockInfo
        });
    } catch (error) {
        console.error('Get stock error:', error);
        return res.status(500).json({
            success: false,
            error: 'Failed to get stock information'
        });
    }
};

module.exports = {
    handleAssistantQuery,
    getStockInfo
};
