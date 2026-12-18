import mongoose from 'mongoose';

export const AGRI_INFO_SECTIONS = [
  'crops',
  'weather',
  'market_prices',
  'tips',
  'inputs',
  'schemes',
];

const agriInfoItemSchema = new mongoose.Schema(
  {
    section: {
      type: String,
      required: true,
      enum: AGRI_INFO_SECTIONS,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    summary: {
      type: String,
      required: true,
      trim: true,
    },
    isSampleData: {
      type: Boolean,
      default: true,
    },
    dataLabel: {
      type: String,
      default: 'Sample / Demo Reference',
      trim: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    // Flexible structured fields tailored to each section (crops, weather, market_prices, tips, inputs, schemes)
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

agriInfoItemSchema.index({ section: 1, category: 1 });

const AgriInfoItem = mongoose.model('AgriInfoItem', agriInfoItemSchema);

export default AgriInfoItem;
