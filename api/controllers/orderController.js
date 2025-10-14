const Order = require("../models/OrderModel");
const Product = require("../models/ProductModel");
const User = require("../models/UserModel");
const { createNotificationHelper } = require("./notificationController");

// @desc    Get farmer orders
// @route   GET /api/orders/farmer
// @access  Private (Farmer only)
exports.getFarmerOrders = async (req, res) => {
  try {
    const orders = await Order.find({ farmer: req.user._id })
      .populate({
        path: "items.product",
        select: "name images",
      })
      .sort("-createdAt");

    res.json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("farmer", "name email phone")
      .populate({
        path: "items.product",
        select: "name images",
      });

    if (!order) {
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });
    }

    if (
      order.farmer._id.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ success: false, message: "Not authorized to view this order" });
    }

    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id
// @access  Private (Farmer or Admin only)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });
    }

    if (
      order.farmer.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this order",
      });
    }

    const previousStatus = order.status;
    order.status = status;

    // Handle stock management based on status change
    if (previousStatus === "pending") {
      if (status === "accepted") {
        // Reduce stock when order is accepted
        for (const item of order.items) {
          const product = await Product.findById(item.product);
          if (product) {
            if (product.quantityAvailable < item.quantity) {
              return res.status(400).json({
                success: false,
                message: `Not enough quantity available for ${product.name}. Current stock: ${product.quantityAvailable}, Ordered: ${item.quantity}`,
              });
            }
            product.quantityAvailable -= item.quantity;
            await product.save();
          }
        }
      } else if (status === "rejected" || status === "cancelled") {
        // Stock remains unchanged when order is rejected/cancelled
        // (since it was never reduced in the first place)
      }
    } else if (previousStatus === "accepted") {
      if (status === "rejected" || status === "cancelled") {
        // Restore stock when accepted order is rejected/cancelled
        for (const item of order.items) {
          const product = await Product.findById(item.product);
          if (product) {
            product.quantityAvailable += item.quantity;
            await product.save();
          }
        }
      }
    }

    await order.save();

    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// @desc    Get all orders (admin only)
// @route   GET /api/orders
// @access  Private (Admin only)
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("farmer", "name")
      .sort("-createdAt"); res.json({
        success: true,
        count: orders.length,
        data: orders,
      });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// @desc    Finalize delivery date (farmer only)
// @route   PUT /api/orders/:id/finalize-delivery
// @access  Private (Farmer only)
exports.finalizeDeliveryDate = async (req, res) => {
  try {
    const { finalizedDate, finalizedTime } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });
    }

    if (order.farmer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this order",
      });
    }

    if (!order.deliveryDetails) {
      return res.status(400).json({
        success: false,
        message: "This order is not a delivery order",
      });
    }    // Update delivery details
    order.deliveryDetails.finalizedDate = finalizedDate;
    order.deliveryDetails.finalizedTime = finalizedTime;
    order.deliveryDetails.isDateFinalized = true;

    await order.save();

 res.json({
      success: true,
      data: order,
      message: "Delivery date finalized successfully",
    });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};
