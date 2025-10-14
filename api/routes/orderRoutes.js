const express = require("express");
const {
  createOrder,
  getFarmerOrders,
  getOrder,
  updateOrderStatus,
  getAllOrders,
  finalizeDeliveryDate,
} = require("../controllers/orderController");
const {
  verifyToken,
  isFarmer,
  isAdmin,
} = require("../utils/authMiddleware");
const router = express.Router();

// Farmer routes
router.get("/farmer", verifyToken, isFarmer, getFarmerOrders);
router.put("/:id/finalize-delivery", verifyToken, isFarmer, finalizeDeliveryDate);

// Shared routes
router.get("/:id", verifyToken, getOrder);
router.put("/:id", verifyToken, updateOrderStatus);

// Admin routes
router.get("/", verifyToken, isAdmin, getAllOrders);

module.exports = router;
