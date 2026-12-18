import mongoose from 'mongoose';
import { deleteLocalProductImage } from '../middleware/uploadMiddleware.js';
import Product from '../models/Product.js';

function cleanupUploadedFile(file) {
  if (file?.filename) {
    deleteLocalProductImage(`/uploads/products/${file.filename}`);
  }
}

function extractMongooseErrorMessage(error) {
  if (error?.name === 'ValidationError') {
    const firstError = Object.values(error.errors)[0];
    return firstError?.message || 'Invalid product data.';
  }
  return null;
}

/**
 * POST /api/products
 * Creates a new agricultural product owned by the authenticated farmer.
 */
export async function createProduct(req, res) {
  try {
    const {
      name,
      description,
      category,
      cropType,
      price,
      priceUnit,
      availableQuantity,
      quantityUnit,
      location,
      status,
    } = req.body;

    const numericPrice =
      price === undefined || price === null || String(price).trim() === ''
        ? NaN
        : Number(price);
    const numericQty =
      availableQuantity === undefined ||
      availableQuantity === null ||
      String(availableQuantity).trim() === ''
        ? NaN
        : Number(availableQuantity);

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      cleanupUploadedFile(req.file);
      return res.status(400).json({
        success: false,
        message: 'Price must be a valid positive number greater than 0.',
      });
    }

    if (!Number.isFinite(numericQty) || numericQty < 0) {
      cleanupUploadedFile(req.file);
      return res.status(400).json({
        success: false,
        message: 'Available quantity must be a non-negative number (0 or more).',
      });
    }

    const images = req.file ? [`/uploads/products/${req.file.filename}`] : [];

    const product = await Product.create({
      farmer: req.user._id,
      name,
      description,
      category,
      cropType,
      price: numericPrice,
      priceUnit: priceUnit || 'kg',
      availableQuantity: numericQty,
      quantityUnit: quantityUnit || 'kg',
      location,
      images,
      status: status || 'active',
    });

    return res.status(201).json({
      success: true,
      message: 'Product added successfully.',
      product,
    });
  } catch (error) {
    cleanupUploadedFile(req.file);

    const validationMessage = extractMongooseErrorMessage(error);
    if (validationMessage) {
      return res.status(400).json({
        success: false,
        message: validationMessage,
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Server error while creating product.',
    });
  }
}

/**
 * GET /api/products/my
 * Returns all products belonging exclusively to the authenticated farmer.
 */
export async function getMyProducts(req, res) {
  try {
    const products = await Product.find({ farmer: req.user._id }).sort({
      createdAt: -1,
    });

    const active = products.filter((p) => p.status === 'active').length;

    return res.status(200).json({
      success: true,
      count: products.length,
      stats: {
        total: products.length,
        active,
        inactive: products.length - active,
      },
      products,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching your products.',
    });
  }
}

/**
 * GET /api/products/:id
 * Returns a single product only if it belongs to the authenticated farmer.
 */
export async function getFarmerProductById(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID.',
      });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    if (product.farmer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You do not own this product.',
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching product.',
    });
  }
}

/**
 * PUT /api/products/:id
 * Updates a product owned by the authenticated farmer.
 */
export async function updateProduct(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      cleanupUploadedFile(req.file);
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID.',
      });
    }

    const product = await Product.findById(id);
    if (!product) {
      cleanupUploadedFile(req.file);
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    if (product.farmer.toString() !== req.user._id.toString()) {
      cleanupUploadedFile(req.file);
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only update your own products.',
      });
    }

    if (req.body.price !== undefined) {
      const numericPrice =
        req.body.price === null || String(req.body.price).trim() === ''
          ? NaN
          : Number(req.body.price);
      if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
        cleanupUploadedFile(req.file);
        return res.status(400).json({
          success: false,
          message: 'Price must be a valid positive number greater than 0.',
        });
      }
      product.price = numericPrice;
    }

    if (req.body.availableQuantity !== undefined) {
      const numericQty =
        req.body.availableQuantity === null ||
        String(req.body.availableQuantity).trim() === ''
          ? NaN
          : Number(req.body.availableQuantity);
      if (!Number.isFinite(numericQty) || numericQty < 0) {
        cleanupUploadedFile(req.file);
        return res.status(400).json({
          success: false,
          message:
            'Available quantity must be a non-negative number (0 or more).',
        });
      }
      product.availableQuantity = numericQty;
    }

    const textFields = [
      'name',
      'description',
      'category',
      'cropType',
      'priceUnit',
      'quantityUnit',
      'location',
      'status',
    ];

    for (const field of textFields) {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    }

    let previousImages = [];
    if (req.file) {
      previousImages = [...product.images];
      product.images = [`/uploads/products/${req.file.filename}`];
    }

    await product.save();

    for (const oldPath of previousImages) {
      deleteLocalProductImage(oldPath);
    }

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully.',
      product,
    });
  } catch (error) {
    cleanupUploadedFile(req.file);

    const validationMessage = extractMongooseErrorMessage(error);
    if (validationMessage) {
      return res.status(400).json({
        success: false,
        message: validationMessage,
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Server error while updating product.',
    });
  }
}

/**
 * DELETE /api/products/:id
 * Deletes a product owned by the authenticated farmer and cleans up local images.
 */
export async function deleteProduct(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID.',
      });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    if (product.farmer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only delete your own products.',
      });
    }

    const imagesToDelete = [...product.images];
    await product.deleteOne();

    for (const imagePath of imagesToDelete) {
      deleteLocalProductImage(imagePath);
    }

    return res.status(200).json({
      success: true,
      message: 'Product deleted successfully.',
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while deleting product.',
    });
  }
}
