import mongoose from 'mongoose';
import Complaint, {
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
} from '../models/Complaint.js';

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function extractMongooseErrorMessage(error) {
  if (error?.name === 'ValidationError') {
    const firstError = Object.values(error.errors)[0];
    return firstError?.message || 'Invalid complaint data.';
  }
  return null;
}

function computeComplaintStats(list) {
  const stats = {
    total: list.length,
    open: 0,
    in_review: 0,
    resolved: 0,
    dismissed: 0,
  };
  for (const item of list) {
    if (Object.prototype.hasOwnProperty.call(stats, item.status)) {
      stats[item.status] += 1;
    }
  }
  return stats;
}

/**
 * POST /api/complaints
 * Allows any authenticated user to submit a complaint.
 */
export async function createComplaint(req, res) {
  try {
    const { title, category, priority = 'medium', description } = req.body;

    const created = await Complaint.create({
      submittedBy: req.user._id,
      userRole: req.user.role,
      title,
      category,
      priority,
      description,
      status: 'open',
    });

    const populated = await Complaint.findById(created._id)
      .populate('submittedBy', 'name email role')
      .populate('handledBy', 'name');

    return res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully.',
      complaint: populated,
    });
  } catch (error) {
    const validationMessage = extractMongooseErrorMessage(error);
    if (validationMessage) {
      return res.status(400).json({
        success: false,
        message: validationMessage,
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Server error while submitting complaint.',
    });
  }
}

/**
 * GET /api/complaints/my
 * Returns complaints submitted by the authenticated user.
 */
export async function getMyComplaints(req, res) {
  try {
    const complaints = await Complaint.find({ submittedBy: req.user._id })
      .populate('handledBy', 'name')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: complaints.length,
      stats: computeComplaintStats(complaints),
      complaints,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching your complaints.',
    });
  }
}

/**
 * GET /api/complaints
 * Admin-only endpoint to view and filter all platform complaints.
 */
export async function getAllComplaints(req, res) {
  try {
    const { status = 'all', category = 'all', search = '' } = req.query;

    const allComplaints = await Complaint.find()
      .populate('submittedBy', 'name email phone role')
      .populate('handledBy', 'name')
      .sort({ createdAt: -1 });

    const stats = computeComplaintStats(allComplaints);

    const trimmedStatus = String(status).trim().toLowerCase();
    const trimmedCategory = String(category).trim();
    const trimmedSearch = String(search).trim();
    const searchRegex = trimmedSearch
      ? new RegExp(escapeRegex(trimmedSearch), 'i')
      : null;

    const filtered = allComplaints.filter((item) => {
      if (trimmedStatus && trimmedStatus !== 'all' && item.status !== trimmedStatus) {
        return false;
      }
      if (
        trimmedCategory &&
        trimmedCategory.toLowerCase() !== 'all' &&
        COMPLAINT_CATEGORIES.includes(trimmedCategory) &&
        item.category !== trimmedCategory
      ) {
        return false;
      }
      if (
        trimmedCategory &&
        trimmedCategory.toLowerCase() !== 'all' &&
        !COMPLAINT_CATEGORIES.includes(trimmedCategory)
      ) {
        return false;
      }
      if (searchRegex) {
        const matched =
          searchRegex.test(item.title) ||
          searchRegex.test(item.description) ||
          searchRegex.test(item.submittedBy?.name || '') ||
          searchRegex.test(item.submittedBy?.email || '');
        if (!matched) return false;
      }
      return true;
    });

    return res.status(200).json({
      success: true,
      count: filtered.length,
      stats,
      complaints: filtered,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching complaints.',
    });
  }
}

/**
 * GET /api/complaints/:id
 * Returns a single complaint to its submitter or an administrator.
 */
export async function getComplaintById(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid complaint ID.',
      });
    }

    const complaint = await Complaint.findById(id)
      .populate('submittedBy', 'name email role')
      .populate('handledBy', 'name');

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    const isOwner =
      complaint.submittedBy?._id?.toString() === req.user._id.toString();
    if (req.user.role !== 'admin' && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own complaints.',
      });
    }

    return res.status(200).json({
      success: true,
      complaint,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching complaint.',
    });
  }
}

/**
 * PATCH /api/complaints/:id/status
 * Admin-only endpoint to update complaint status and administrative notes.
 */
export async function updateComplaintStatus(req, res) {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid complaint ID.',
      });
    }

    const normalizedStatus = String(status || '').trim().toLowerCase();
    if (!COMPLAINT_STATUSES.includes(normalizedStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be open, in_review, resolved, or dismissed.',
      });
    }

    const complaint = await Complaint.findById(id);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    complaint.status = normalizedStatus;
    if (adminNotes !== undefined) {
      complaint.adminNotes = String(adminNotes).trim();
    }
    complaint.handledBy = req.user._id;
    complaint.resolvedAt = ['resolved', 'dismissed'].includes(normalizedStatus)
      ? new Date()
      : null;

    await complaint.save();

    const populated = await Complaint.findById(complaint._id)
      .populate('submittedBy', 'name email phone role')
      .populate('handledBy', 'name');

    return res.status(200).json({
      success: true,
      message: 'Complaint updated successfully.',
      complaint: populated,
    });
  } catch (error) {
    const validationMessage = extractMongooseErrorMessage(error);
    if (validationMessage) {
      return res.status(400).json({
        success: false,
        message: validationMessage,
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Server error while updating complaint status.',
    });
  }
}
