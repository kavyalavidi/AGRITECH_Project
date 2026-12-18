import mongoose from 'mongoose';
import { SOIL_TYPES } from './FarmerProfile.js';

export const LAND_AREA_UNITS = ['acres', 'hectares'];

export const WATER_AVAILABILITY_OPTIONS = [
  'Abundant',
  'Moderate',
  'Limited',
  'Rainfed Only',
];

export const LEASE_PRICE_PERIODS = [
  'per acre / year',
  'per year',
  'per season',
  'per month',
];

export const LAND_AVAILABILITY_STATUSES = [
  'available',
  'leased',
  'unavailable',
];

const landSchema = new mongoose.Schema(
  {
    landowner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Land title is required'],
      trim: true,
      minlength: [3, 'Land title must be at least 3 characters'],
      maxlength: [120, 'Land title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Land description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    location: {
      village: {
        type: String,
        required: [true, 'Village is required'],
        trim: true,
        maxlength: [80, 'Village cannot exceed 80 characters'],
      },
      district: {
        type: String,
        required: [true, 'District is required'],
        trim: true,
        maxlength: [80, 'District cannot exceed 80 characters'],
      },
      state: {
        type: String,
        required: [true, 'State is required'],
        trim: true,
        maxlength: [80, 'State cannot exceed 80 characters'],
      },
    },
    totalArea: {
      type: Number,
      required: [true, 'Total land area is required'],
      min: [0.01, 'Total area must be greater than 0'],
      max: [100000, 'Total area seems too large'],
    },
    areaUnit: {
      type: String,
      enum: {
        values: LAND_AREA_UNITS,
        message: 'Area unit must be acres or hectares',
      },
      default: 'acres',
    },
    soilType: {
      type: String,
      required: [true, 'Soil type is required'],
      enum: {
        values: SOIL_TYPES,
        message: 'Please select a valid soil type',
      },
    },
    waterAvailability: {
      type: String,
      required: [true, 'Water availability is required'],
      enum: {
        values: WATER_AVAILABILITY_OPTIONS,
        message: 'Please select a valid water availability level',
      },
    },
    facilities: {
      type: [String],
      default: [],
    },
    expectedLeasePrice: {
      type: Number,
      required: [true, 'Expected lease price is required'],
      min: [1, 'Expected lease price must be greater than 0'],
    },
    pricePeriod: {
      type: String,
      enum: {
        values: LEASE_PRICE_PERIODS,
        message: 'Please select a valid lease price period',
      },
      default: 'per year',
    },
    leaseDuration: {
      type: String,
      required: [true, 'Lease duration is required'],
      trim: true,
      minlength: [2, 'Lease duration must be at least 2 characters'],
      maxlength: [80, 'Lease duration cannot exceed 80 characters'],
    },
    images: {
      type: [String],
      default: [],
    },
    availabilityStatus: {
      type: String,
      enum: {
        values: LAND_AVAILABILITY_STATUSES,
        message: 'Availability status must be available, leased, or unavailable',
      },
      default: 'available',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

landSchema.index({ 'location.district': 1, 'location.state': 1 });
landSchema.index({ soilType: 1, waterAvailability: 1, availabilityStatus: 1 });
landSchema.index({ createdAt: -1 });

const Land = mongoose.model('Land', landSchema);

export default Land;
