/**
 * AI Assistant Routes
 * Routes for the farming voice assistant
 */

const express = require('express');
const router = express.Router();
const { 
    handleAssistantQuery, 
    getStockInfo
} = require('../controllers/aiAssistantController');
const { verifyToken } = require('../utils/authMiddleware');

/**
 * @route   POST /api/assistant
 * @desc    Process user query (text or voice transcript)
 * @access  Protected (requires authentication)
 */
router.post('/', verifyToken, handleAssistantQuery);

/**
 * @route   GET /api/assistant/stock
 * @desc    Get current stock information
 * @access  Protected (requires authentication)
 */
router.get('/stock', verifyToken, getStockInfo);

module.exports = router;
