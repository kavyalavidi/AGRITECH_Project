import mongoose from 'mongoose';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

function parsePositiveInteger(value) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return null;
  }
  const num = Number(value);
  if (!Number.isInteger(num) || num < 1) {
    return null;
  }
  return num;
}

async function buildFormattedCart(customerId) {
  const cart = await Cart.findOne({ customer: customerId }).populate({
    path: 'items.product',
    select:
      'name description category cropType price priceUnit availableQuantity quantityUnit location images status farmer',
    populate: {
      path: 'farmer',
      select: 'name',
    },
  });

  if (!cart) {
    return {
      items: [],
      totalItems: 0,
      totalQuantity: 0,
      totalAmount: 0,
    };
  }

  // Filter out products that were deleted or made inactive since being added
  const validItems = cart.items.filter(
    (item) => item.product && item.product.status === 'active'
  );

  if (validItems.length !== cart.items.length) {
    cart.items = validItems.map((item) => ({
      product: item.product._id,
      quantity: item.quantity,
    }));
    await cart.save();
  }

  let totalQuantity = 0;
  let totalAmount = 0;

  const formattedItems = validItems.map((item) => {
    const prod = item.product;
    const subtotal = Number((prod.price * item.quantity).toFixed(2));
    totalQuantity += item.quantity;
    totalAmount += subtotal;

    return {
      product: prod,
      quantity: item.quantity,
      subtotal,
    };
  });

  return {
    items: formattedItems,
    totalItems: formattedItems.length,
    totalQuantity,
    totalAmount: Number(totalAmount.toFixed(2)),
  };
}

/**
 * GET /api/cart
 * Returns the authenticated customer's cart.
 */
export async function getCart(req, res) {
  try {
    const cart = await buildFormattedCart(req.user._id);
    return res.status(200).json({
      success: true,
      cart,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching cart.',
    });
  }
}

/**
 * POST /api/cart
 * Adds an active product to the authenticated customer's cart or increments quantity.
 */
export async function addToCart(req, res) {
  try {
    const { productId, quantity = 1 } = req.body;

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Valid product ID is required.',
      });
    }

    const parsedQty = parsePositiveInteger(quantity);
    if (!parsedQty) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be a positive whole number of at least 1.',
      });
    }

    const product = await Product.findById(productId);
    if (!product || product.status !== 'active') {
      return res.status(404).json({
        success: false,
        message: 'Product not found or currently unavailable.',
      });
    }

    if (product.availableQuantity < 1) {
      return res.status(400).json({
        success: false,
        message: 'This product is currently out of stock.',
      });
    }

    let cart = await Cart.findOne({ customer: req.user._id });
    if (!cart) {
      cart = new Cart({ customer: req.user._id, items: [] });
    }

    const existingItem = cart.items.find(
      (item) => item.product.toString() === productId
    );
    const nextQuantity = existingItem
      ? existingItem.quantity + parsedQty
      : parsedQty;

    if (nextQuantity > product.availableQuantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.availableQuantity} ${product.quantityUnit} available in stock.`,
      });
    }

    if (existingItem) {
      existingItem.quantity = nextQuantity;
    } else {
      cart.items.push({ product: product._id, quantity: nextQuantity });
    }

    await cart.save();
    const formattedCart = await buildFormattedCart(req.user._id);

    return res.status(200).json({
      success: true,
      message: 'Product added to cart.',
      cart: formattedCart,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while adding product to cart.',
    });
  }
}

/**
 * PUT /api/cart/:productId
 * Updates the quantity of an existing item in the authenticated customer's cart.
 */
export async function updateCartItemQuantity(req, res) {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID.',
      });
    }

    const parsedQty = parsePositiveInteger(quantity);
    if (!parsedQty) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be a positive whole number of at least 1.',
      });
    }

    const product = await Product.findById(productId);
    if (!product || product.status !== 'active') {
      return res.status(404).json({
        success: false,
        message: 'Product not found or currently unavailable.',
      });
    }

    if (parsedQty > product.availableQuantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.availableQuantity} ${product.quantityUnit} available in stock.`,
      });
    }

    const cart = await Cart.findOne({ customer: req.user._id });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found.',
      });
    }

    const targetItem = cart.items.find(
      (item) => item.product.toString() === productId
    );
    if (!targetItem) {
      return res.status(404).json({
        success: false,
        message: 'Product is not in your cart.',
      });
    }

    targetItem.quantity = parsedQty;
    await cart.save();

    const formattedCart = await buildFormattedCart(req.user._id);
    return res.status(200).json({
      success: true,
      message: 'Cart quantity updated.',
      cart: formattedCart,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while updating cart item.',
    });
  }
}

/**
 * DELETE /api/cart/:productId
 * Removes a product from the authenticated customer's cart.
 */
export async function removeFromCart(req, res) {
  try {
    const { productId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID.',
      });
    }

    const cart = await Cart.findOne({ customer: req.user._id });
    if (!cart) {
      return res.status(200).json({
        success: true,
        message: 'Cart is already empty.',
        cart: { items: [], totalItems: 0, totalQuantity: 0, totalAmount: 0 },
      });
    }

    const initialLength = cart.items.length;
    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId
    );

    if (cart.items.length === initialLength) {
      return res.status(404).json({
        success: false,
        message: 'Product is not in your cart.',
      });
    }

    await cart.save();
    const formattedCart = await buildFormattedCart(req.user._id);

    return res.status(200).json({
      success: true,
      message: 'Product removed from cart.',
      cart: formattedCart,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while removing product from cart.',
    });
  }
}

/**
 * DELETE /api/cart
 * Clears all items from the authenticated customer's cart.
 */
export async function clearCart(req, res) {
  try {
    const cart = await Cart.findOne({ customer: req.user._id });
    if (cart && cart.items.length > 0) {
      cart.items = [];
      await cart.save();
    }

    return res.status(200).json({
      success: true,
      message: 'Cart cleared.',
      cart: { items: [], totalItems: 0, totalQuantity: 0, totalAmount: 0 },
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while clearing cart.',
    });
  }
}
