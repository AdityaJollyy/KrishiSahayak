/**
 * In-memory stock management system for the farming voice assistant
 * Stores stock data in memory (can be replaced with database later)
 */

// In-memory stock storage (per user session)
// Format: { userId: { itemName: quantity } }
const stockData = {};

/**
 * Initialize stock for a user if not exists
 * @param {string} userId - User identifier
 */
function initializeUserStock(userId) {
    if (!stockData[userId]) {
        stockData[userId] = {};
    }
}

/**
 * Add stock item or increase quantity
 * @param {string} userId - User identifier
 * @param {string} item - Item name (e.g., "urea", "seeds", "pesticide")
 * @param {number} qty - Quantity to add
 * @returns {object} Result object with success status and message
 */
function addStock(userId, item, qty) {
    try {
        initializeUserStock(userId);
        
        // Normalize item name (lowercase, trim)
        const normalizedItem = item.toLowerCase().trim();
        const quantity = parseFloat(qty);
        
        if (isNaN(quantity) || quantity <= 0) {
            return {
                success: false,
                message: `Invalid quantity: ${qty}`,
                stock: stockData[userId]
            };
        }
        
        // Add or update stock
        if (stockData[userId][normalizedItem]) {
            stockData[userId][normalizedItem] += quantity;
        } else {
            stockData[userId][normalizedItem] = quantity;
        }
        
        return {
            success: true,
            message: `Added ${quantity} units of ${normalizedItem}. New total: ${stockData[userId][normalizedItem]} units.`,
            item: normalizedItem,
            quantity: stockData[userId][normalizedItem],
            stock: stockData[userId]
        };
    } catch (error) {
        return {
            success: false,
            message: `Error adding stock: ${error.message}`,
            stock: stockData[userId] || {}
        };
    }
}

/**
 * Remove stock item or decrease quantity
 * @param {string} userId - User identifier
 * @param {string} item - Item name
 * @param {number} qty - Quantity to remove
 * @returns {object} Result object with success status and message
 */
function removeStock(userId, item, qty) {
    try {
        initializeUserStock(userId);
        
        const normalizedItem = item.toLowerCase().trim();
        const quantity = parseFloat(qty);
        
        if (isNaN(quantity) || quantity <= 0) {
            return {
                success: false,
                message: `Invalid quantity: ${qty}`,
                stock: stockData[userId]
            };
        }
        
        // Check if item exists
        if (!stockData[userId][normalizedItem]) {
            return {
                success: false,
                message: `Item '${normalizedItem}' not found in stock.`,
                stock: stockData[userId]
            };
        }
        
        // Check if enough quantity available
        if (stockData[userId][normalizedItem] < quantity) {
            return {
                success: false,
                message: `Insufficient stock. Available: ${stockData[userId][normalizedItem]} units, requested: ${quantity} units.`,
                stock: stockData[userId]
            };
        }
        
        // Remove quantity
        stockData[userId][normalizedItem] -= quantity;
        
        // Remove item if quantity becomes 0
        const remainingQty = stockData[userId][normalizedItem];
        if (remainingQty === 0) {
            delete stockData[userId][normalizedItem];
        }
        
        return {
            success: true,
            message: remainingQty > 0 
                ? `Removed ${quantity} units of ${normalizedItem}. Remaining: ${remainingQty} units.`
                : `Removed ${quantity} units of ${normalizedItem}. Item is now out of stock.`,
            item: normalizedItem,
            quantity: remainingQty,
            stock: stockData[userId]
        };
    } catch (error) {
        return {
            success: false,
            message: `Error removing stock: ${error.message}`,
            stock: stockData[userId] || {}
        };
    }
}

/**
 * Update stock item to a specific quantity
 * @param {string} userId - User identifier
 * @param {string} item - Item name
 * @param {number} qty - New quantity
 * @returns {object} Result object with success status and message
 */
function updateStock(userId, item, qty) {
    try {
        initializeUserStock(userId);
        
        const normalizedItem = item.toLowerCase().trim();
        const quantity = parseFloat(qty);
        
        if (isNaN(quantity) || quantity < 0) {
            return {
                success: false,
                message: `Invalid quantity: ${qty}`,
                stock: stockData[userId]
            };
        }
        
        const oldQuantity = stockData[userId][normalizedItem] || 0;
        
        if (quantity === 0) {
            delete stockData[userId][normalizedItem];
            return {
                success: true,
                message: `Removed ${normalizedItem} from stock (quantity set to 0).`,
                item: normalizedItem,
                quantity: 0,
                stock: stockData[userId]
            };
        }
        
        stockData[userId][normalizedItem] = quantity;
        
        return {
            success: true,
            message: `Updated ${normalizedItem} from ${oldQuantity} to ${quantity} units.`,
            item: normalizedItem,
            quantity: quantity,
            stock: stockData[userId]
        };
    } catch (error) {
        return {
            success: false,
            message: `Error updating stock: ${error.message}`,
            stock: stockData[userId] || {}
        };
    }
}

/**
 * Get all stock for a user
 * @param {string} userId - User identifier
 * @returns {object} Result object with stock data
 */
function getStock(userId) {
    try {
        initializeUserStock(userId);
        
        const stock = stockData[userId];
        const itemCount = Object.keys(stock).length;
        
        if (itemCount === 0) {
            return {
                success: true,
                message: "Your stock is empty.",
                stock: {},
                itemCount: 0
            };
        }
        
        // Create a formatted message
        const items = Object.entries(stock).map(([item, qty]) => `${item}: ${qty} units`);
        const message = `You have ${itemCount} item(s) in stock: ${items.join(', ')}.`;
        
        return {
            success: true,
            message: message,
            stock: stock,
            itemCount: itemCount
        };
    } catch (error) {
        return {
            success: false,
            message: `Error getting stock: ${error.message}`,
            stock: {},
            itemCount: 0
        };
    }
}

/**
 * Clear all stock for a user (useful for testing)
 * @param {string} userId - User identifier
 * @returns {object} Result object
 */
function clearStock(userId) {
    stockData[userId] = {};
    return {
        success: true,
        message: "Stock cleared successfully.",
        stock: {}
    };
}

module.exports = {
    addStock,
    removeStock,
    updateStock,
    getStock,
    clearStock
};
