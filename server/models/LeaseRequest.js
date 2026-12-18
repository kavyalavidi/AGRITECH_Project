import mongoose from 'mongoose';

export const LEASE_REQUEST_STATUSES = ['pending', 'approved', 'rejected'];

const leaseRequestSchema = new mongoose.Schema(
  {
    land: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Land',
      required: true,
      index: true,
    },
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    landowner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    proposedDuration: {
      type: String,
      required: [true, 'Proposed lease duration is required'],
      trim: true,
      minlength: [2, 'Proposed duration must be at least 2 characters'],
      maxlength: [80, 'Proposed duration cannot exceed 80 characters'],
    },
    proposedLeasePrice: {
      type: Number,
      min: [1, 'Proposed lease price must be greater than 0'],
      default: undefined,
    },
    plannedCrops: {
      type: String,
      required: [true, 'Planned crops are required'],
      trim: true,
      minlength: [2, 'Please describe your planned crops'],
      maxlength: [200, 'Planned crops cannot exceed 200 characters'],
    },
    farmerPhone: {
      type: String,
      trim: true,
      maxlength: [20, 'Contact phone cannot exceed 20 characters'],
      default: '',
    },
    message: {
      type: String,
      required: [true, 'Message to landowner is required'],
      trim: true,
      minlength: [5, 'Message must be at least 5 characters'],
      maxlength: [1000, 'Message cannot exceed 1000 characters'],
    },
    status: {
      type: String,
      enum: {
        values: LEASE_REQUEST_STATUSES,
        message: 'Status must be pending, approved, or rejected',
      },
      default: 'pending',
      index: true,
    },
    landownerResponse: {
      type: String,
      trim: true,
      maxlength: [500, 'Response note cannot exceed 500 characters'],
      default: '',
    },
    respondedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

leaseRequestSchema.index({ land: 1, farmer: 1, status: 1 });
leaseRequestSchema.index({ landowner: 1, status: 1, createdAt: -1 });

const LeaseRequest = mongoose.model('LeaseRequest', leaseRequestSchema);

export default LeaseRequest;
