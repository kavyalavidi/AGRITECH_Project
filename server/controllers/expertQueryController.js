import mongoose from 'mongoose';
import ExpertQuery, { EXPERT_QUERY_CATEGORIES } from '../models/ExpertQuery.js';

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function extractMongooseErrorMessage(error) {
  if (error?.name === 'ValidationError') {
    const firstError = Object.values(error.errors)[0];
    return firstError?.message || 'Invalid expert query data.';
  }
  return null;
}

/**
 * POST /api/expert-queries
 * Allows an authenticated farmer to submit an agricultural question to experts.
 */
export async function createExpertQuery(req, res) {
  try {
    const { subject, category, cropName = '', question } = req.body;

    const created = await ExpertQuery.create({
      farmer: req.user._id,
      subject,
      category,
      cropName,
      question,
      status: 'pending',
    });

    const populated = await ExpertQuery.findById(created._id)
      .populate('farmer', 'name')
      .populate('expert', 'name');

    return res.status(201).json({
      success: true,
      message: 'Your agricultural query has been submitted to experts.',
      query: populated,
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
      message: 'Server error while submitting expert query.',
    });
  }
}

/**
 * GET /api/expert-queries/my
 * Returns all agricultural queries submitted by the authenticated farmer.
 */
export async function getMyExpertQueries(req, res) {
  try {
    const queries = await ExpertQuery.find({ farmer: req.user._id })
      .populate('expert', 'name')
      .sort({ createdAt: -1 });

    const answered = queries.filter((q) => q.status === 'answered').length;

    return res.status(200).json({
      success: true,
      count: queries.length,
      stats: {
        total: queries.length,
        pending: queries.length - answered,
        answered,
      },
      queries,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching your queries.',
    });
  }
}

/**
 * GET /api/expert-queries/expert
 * Allows authenticated Agricultural Experts to view and filter all farmer queries.
 */
export async function getExpertQueries(req, res) {
  try {
    const { status = 'all', category = 'all', search = '' } = req.query;

    const allQueries = await ExpertQuery.find()
      .populate('farmer', 'name email phone')
      .populate('expert', 'name')
      .sort({ status: 1, createdAt: -1 });

    const answeredCount = allQueries.filter(
      (q) => q.status === 'answered'
    ).length;

    const trimmedStatus = String(status).trim().toLowerCase();
    const trimmedCategory = String(category).trim();
    const trimmedSearch = String(search).trim();
    const searchRegex = trimmedSearch
      ? new RegExp(escapeRegex(trimmedSearch), 'i')
      : null;

    const filtered = allQueries.filter((item) => {
      if (trimmedStatus && trimmedStatus !== 'all' && item.status !== trimmedStatus) {
        return false;
      }
      if (
        trimmedCategory &&
        trimmedCategory.toLowerCase() !== 'all' &&
        EXPERT_QUERY_CATEGORIES.includes(trimmedCategory) &&
        item.category !== trimmedCategory
      ) {
        return false;
      }
      if (
        trimmedCategory &&
        trimmedCategory.toLowerCase() !== 'all' &&
        !EXPERT_QUERY_CATEGORIES.includes(trimmedCategory)
      ) {
        return false;
      }
      if (searchRegex) {
        const matched =
          searchRegex.test(item.subject) ||
          searchRegex.test(item.question) ||
          searchRegex.test(item.cropName || '') ||
          searchRegex.test(item.farmer?.name || '');
        if (!matched) return false;
      }
      return true;
    });

    return res.status(200).json({
      success: true,
      count: filtered.length,
      stats: {
        total: allQueries.length,
        pending: allQueries.length - answeredCount,
        answered: answeredCount,
      },
      queries: filtered,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching farmer queries.',
    });
  }
}

/**
 * GET /api/expert-queries/:id
 * Returns a single query to its owning farmer or any agricultural expert.
 */
export async function getExpertQueryById(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid query ID.',
      });
    }

    const query = await ExpertQuery.findById(id)
      .populate('farmer', 'name email phone')
      .populate('expert', 'name');

    if (!query) {
      return res.status(404).json({
        success: false,
        message: 'Expert query not found.',
      });
    }

    if (
      req.user.role === 'farmer' &&
      query.farmer?._id?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own queries.',
      });
    }

    return res.status(200).json({
      success: true,
      query,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching query.',
    });
  }
}

/**
 * PATCH /api/expert-queries/:id/answer
 * Allows an authenticated Agricultural Expert to answer a farmer's query.
 */
export async function answerExpertQuery(req, res) {
  try {
    const { id } = req.params;
    const { answer } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid query ID.',
      });
    }

    const trimmedAnswer = String(answer || '').trim();
    if (trimmedAnswer.length < 5) {
      return res.status(400).json({
        success: false,
        message: 'Expert answer must be at least 5 characters.',
      });
    }

    const query = await ExpertQuery.findById(id);
    if (!query) {
      return res.status(404).json({
        success: false,
        message: 'Expert query not found.',
      });
    }

    query.answer = trimmedAnswer;
    query.status = 'answered';
    query.expert = req.user._id;
    query.answeredAt = new Date();
    await query.save();

    const populated = await ExpertQuery.findById(query._id)
      .populate('farmer', 'name email phone')
      .populate('expert', 'name');

    return res.status(200).json({
      success: true,
      message: 'Response submitted successfully.',
      query: populated,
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
      message: 'Server error while saving expert response.',
    });
  }
}
