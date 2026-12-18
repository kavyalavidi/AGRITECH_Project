import mongoose from 'mongoose';

export const PRODUCT_CATEGORIES = [
  'Vegetables',
  'Fruits',
  'Grains',
  'Pulses',
  'Oilseeds',
  'Spices',
  'Other agricultural products',
];

export const PRODUCT_UNITS = [
  'kg',
  'quintal',
  'ton',
  'liter',
  'dozen',
  'bundle',
  'piece',
];

export const PRODUCT_STATUSES = ['active', 'inactive'];

const productSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      minlength: [2, 'Product name must be at least 2 characters'],
      maxlength: [120, 'Product name cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
      minlength: [5, 'Description must be at least 5 characters'],
      maxlength: [1500, 'Description cannot exceed 1500 characters'],
    },
    category: {
      type: String,
      required: [true, 'Product category is required'],
      enum: {
        values: PRODUCT_CATEGORIES,
        message: 'Please select a valid product category',
      },
    },
    cropType: {
      type: String,
      required: [true, 'Crop type is required'],
      trim: true,
      minlength: [2, 'Crop type must be at least 2 characters'],
      maxlength: [80, 'Crop type cannot exceed 80 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0.01, 'Price must be greater than 0'],
    },
    priceUnit: {
      type: String,
      enum: {
        values: PRODUCT_UNITS,
        message: 'Please select a valid price unit',
      },
      default: 'kg',
    },
    availableQuantity: {
      type: Number,
      required: [true, 'Available quantity is required'],
      min: [0, 'Available quantity cannot be negative'],
    },
    quantityUnit: {
      type: String,
      enum: {
        values: PRODUCT_UNITS,
        message: 'Please select a valid quantity unit',
      },
      default: 'kg',
    },
    location: {
      type: String,
      required: [true, 'Product location is required'],
      trim: true,
      minlength: [2, 'Location must be at least 2 characters'],
      maxlength: [120, 'Location cannot exceed 120 characters'],
    },
    images: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: {
        values: PRODUCT_STATUSES,
        message: 'Status must be active or inactive',
      },
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

productSchema.index({ farmer: 1, status: 1 });
productSchema.index({ category: 1, status: 1 });
productSchema.index({ createdAt: -1 });

const Product = mongoose.model('Product', productSchema);

export default Product;
