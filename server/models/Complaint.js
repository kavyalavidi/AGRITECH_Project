import mongoose from 'mongoose';
import { ALL_ROLES } from '../utils/roles.js';

export const COMPLAINT_CATEGORIES = [
  'Product Quality / Listing',
  'Order / Cart Issue',
  'Land Leasing Issue',
  'User Conduct',
  'Technical / Account Bug',
  'Other',
];

export const COMPLAINT_PRIORITIES = ['low', 'medium', 'high'];

export const COMPLAINT_STATUSES = [
  'open',
  'in_review',
  'resolved',
  'dismissed',
];

const complaintSchema = new mongoose.Schema(
  {
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    userRole: {
      type: String,
      required: true,
      enum: ALL_ROLES,
    },
    title: {
      type: String,
      required: [true, 'Complaint title is required'],
      trim: true,
      minlength: [3, 'Complaint title must be at least 3 characters'],
      maxlength: [150, 'Complaint title cannot exceed 150 characters'],
    },
    category: {
      type: String,
      required: [true, 'Complaint category is required'],
      enum: {
        values: COMPLAINT_CATEGORIES,
        message: 'Please select a valid complaint category',
      },
      index: true,
    },
    priority: {
      type: String,
      enum: {
        values: COMPLAINT_PRIORITIES,
        message: 'Priority must be low, medium, or high',
      },
      default: 'medium',
    },
    description: {
      type: String,
      required: [true, 'Complaint description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [2500, 'Description cannot exceed 2500 characters'],
    },
    status: {
      type: String,
      enum: {
        values: COMPLAINT_STATUSES,
        message: 'Status must be open, in_review, resolved, or dismissed',
      },
      default: 'open',
      index: true,
    },
    adminNotes: {
      type: String,
      trim: true,
      maxlength: [1500, 'Admin notes cannot exceed 1500 characters'],
      default: '',
    },
    handledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

complaintSchema.index({ submittedBy: 1, createdAt: -1 });
complaintSchema.index({ status: 1, createdAt: -1 });

const Complaint = mongoose.model('Complaint', complaintSchema);

export default Complaint;
