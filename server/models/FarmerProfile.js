import mongoose from 'mongoose';

export const LAND_AREA_UNITS = ['acres', 'hectares'];

export const SOIL_TYPES = [
  'Alluvial',
  'Black',
  'Red',
  'Loamy',
  'Sandy',
  'Clay',
  'Laterite',
  'Other',
];

export const IRRIGATION_TYPES = [
  'Borewell',
  'Canal',
  'Drip',
  'Sprinkler',
  'Rainfed',
  'River',
  'Well',
  'Other',
];

const farmerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    farmName: {
      type: String,
      required: [true, 'Farm name is required'],
      trim: true,
      minlength: [2, 'Farm name must be at least 2 characters'],
      maxlength: [100, 'Farm name cannot exceed 100 characters'],
    },
    farmerName: {
      type: String,
      required: [true, 'Farmer name is required'],
      trim: true,
      minlength: [2, 'Farmer name must be at least 2 characters'],
      maxlength: [80, 'Farmer name cannot exceed 80 characters'],
    },
    address: {
      type: String,
      trim: true,
      maxlength: [200, 'Address cannot exceed 200 characters'],
      default: '',
    },
    village: {
      type: String,
      required: [true, 'Village is required'],
      trim: true,
      maxlength: [80, 'Village cannot exceed 80 characters'],
    },
    mandal: {
      type: String,
      trim: true,
      maxlength: [80, 'Mandal cannot exceed 80 characters'],
      default: '',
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
    pincode: {
      type: String,
      trim: true,
      match: [/^\d{6}$/, 'Pincode must be a valid 6-digit number'],
      default: undefined,
    },
    totalLandArea: {
      type: Number,
      required: [true, 'Total land area is required'],
      min: [0.01, 'Total land area must be greater than 0'],
      max: [100000, 'Total land area seems too large'],
    },
    landAreaUnit: {
      type: String,
      enum: {
        values: LAND_AREA_UNITS,
        message: 'Land area unit must be acres or hectares',
      },
      default: 'acres',
    },
    soilType: {
      type: String,
      enum: {
        values: SOIL_TYPES,
        message: 'Please select a valid soil type',
      },
      required: [true, 'Soil type is required'],
    },
    irrigationType: {
      type: String,
      enum: {
        values: IRRIGATION_TYPES,
        message: 'Please select a valid irrigation type',
      },
      required: [true, 'Irrigation type is required'],
    },
    primaryCrops: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length <= 20,
        message: 'You can list up to 20 primary crops',
      },
    },
    farmingExperience: {
      type: Number,
      min: [0, 'Farming experience cannot be negative'],
      max: [100, 'Farming experience cannot exceed 100 years'],
      default: 0,
    },
    profileImage: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

farmerProfileSchema.index({ district: 1, state: 1 });

const FarmerProfile = mongoose.model('FarmerProfile', farmerProfileSchema);

export default FarmerProfile;
