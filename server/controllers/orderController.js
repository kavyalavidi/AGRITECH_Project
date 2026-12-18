import mongoose from 'mongoose';
import Cart from '../models/Cart.js';
import Order, { PAYMENT_METHODS } from '../models/Order.js';
import Product from '../models/Product.js';

/**
 * POST /api/orders
 * Places a customer order from their active cart without any paid external gateway.
 */
export async function createOrderFromCart(req, res) {
  try {
    const {
      fullName,
      phone,
      address,
      city,
      state,
      pincode = '',
      paymentMethod = 'Cash on Delivery',
    } = req.body;

    if (!fullName || !phone || !address || !city || !state) {
      return res.status(400).json({
        success: false,
        message:
          'Full name, phone, address, city, and state are required to place an order.',
      });
    }

    if (!PAYMENT_METHODS.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment method selected.',
      });
    }

    const cart = await Cart.findOne({ customer: req.user._id }).populate(
      'items.product'
    );

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Your cart is empty.',
      });
    }

    const orderItems = [];
    let totalAmount = 0;

    for (const cartItem of cart.items) {
      const prod = cartItem.product;
      if (!prod || prod.status !== 'active') {
        return res.status(400).json({
          success: false,
          message:
            'One or more products in your cart are no longer available. Please review your cart.',
        });
      }

      if (cartItem.quantity > prod.availableQuantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for "${prod.name}". Only ${prod.availableQuantity} ${prod.quantityUnit} left.`,
        });
      }

      const subtotal = Number((prod.price * cartItem.quantity).toFixed(2));
      totalAmount += subtotal;

      orderItems.push({
        product: prod._id,
        seller: prod.farmer,
        name: prod.name,
        price: prod.price,
        priceUnit: prod.priceUnit,
        quantity: cartItem.quantity,
        quantityUnit: prod.quantityUnit,
        subtotal,
        image: prod.images?.[0] || '',
      });
    }

    // Deduct stock for ordered quantities
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { availableQuantity: -item.quantity },
      });
    }

    const order = await Order.create({
      customer: req.user._id,
      items: orderItems,
      totalAmount: Number(totalAmount.toFixed(2)),
      deliveryDetails: {
        fullName: String(fullName).trim(),
        phone: String(phone).trim(),
        address: String(address).trim(),
        city: String(city).trim(),
        state: String(state).trim(),
        pincode: String(pincode).trim(),
      },
      paymentMethod,
      status: 'pending',
    });

    cart.items = [];
    await cart.save();

    const populated = await Order.findById(order._id)
      .populate('customer', 'name email phone')
      .populate('items.seller', 'name');

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully.',
      order: populated,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while placing order.',
    });
  }
}

/**
 * GET /api/orders/my
 * Returns all orders placed by the authenticated buyer.
 */
export async function getMyOrders(req, res) {
  try {
    const orders = await Order.find({ customer: req.user._id })
      .populate('items.seller', 'name')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching your orders.',
    });
  }
}

/**
 * GET /api/orders/:id
 * Returns a single order only if it belongs to the authenticated buyer.
 */
export async function getMyOrderById(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID.',
      });
    }

    const order = await Order.findById(id)
      .populate('customer', 'name email phone role')
      .populate('items.seller', 'name');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    const ownerId = order.customer?._id?.toString() || order.customer?.toString();
    if (ownerId !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own orders.',
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching order details.',
    });
  }
}

/**
 * PATCH /api/orders/:id/cancel
 * Allows the owning customer to cancel a pending order and restores product stock.
 */
export async function cancelMyOrder(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID.',
      });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    if (order.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only cancel your own orders.',
      });
    }

    if (order.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Only pending orders can be cancelled (current status: ${order.status}).`,
      });
    }

    order.status = 'cancelled';
    order.statusNotes = 'Cancelled by customer.';
    await order.save();

    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { availableQuantity: item.quantity },
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Order cancelled successfully.',
      order,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while cancelling order.',
    });
  }
}
