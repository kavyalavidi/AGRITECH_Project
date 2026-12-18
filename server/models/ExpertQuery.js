import mongoose from 'mongoose';

export const EXPERT_QUERY_CATEGORIES = [
  'Crop Management',
  'Soil & Fertility',
  'Pest & Disease Control',
  'Irrigation & Water',
  'Weather & Seasonal Advice',
  'Fertilizers & Inputs',
  'Other',
];

export const EXPERT_QUERY_STATUSES = ['pending', 'answered'];

const expertQuerySchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    expert: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    subject: {
      type: String,
      required: [true, 'Query subject is required'],
      trim: true,
      minlength: [3, 'Subject must be at least 3 characters'],
      maxlength: [150, 'Subject cannot exceed 150 characters'],
    },
    category: {
      type: String,
      required: [true, 'Query category is required'],
      enum: {
        values: EXPERT_QUERY_CATEGORIES,
        message: 'Please select a valid query category',
      },
      index: true,
    },
    cropName: {
      type: String,
      trim: true,
      maxlength: [80, 'Crop name cannot exceed 80 characters'],
      default: '',
    },
    question: {
      type: String,
      required: [true, 'Question details are required'],
      trim: true,
      minlength: [10, 'Question must be at least 10 characters'],
      maxlength: [2000, 'Question cannot exceed 2000 characters'],
    },
    status: {
      type: String,
      enum: {
        values: EXPERT_QUERY_STATUSES,
        message: 'Status must be pending or answered',
      },
      default: 'pending',
      index: true,
    },
    answer: {
      type: String,
      trim: true,
      maxlength: [3000, 'Answer cannot exceed 3000 characters'],
      default: '',
    },
    answeredAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

expertQuerySchema.index({ farmer: 1, createdAt: -1 });
expertQuerySchema.index({ status: 1, createdAt: -1 });

const ExpertQuery = mongoose.model('ExpertQuery', expertQuerySchema);

export default ExpertQuery;
