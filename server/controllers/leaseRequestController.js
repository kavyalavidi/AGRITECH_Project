import mongoose from 'mongoose';
import Land from '../models/Land.js';
import LeaseRequest from '../models/LeaseRequest.js';

function extractMongooseErrorMessage(error) {
  if (error?.name === 'ValidationError') {
    const firstError = Object.values(error.errors)[0];
    return firstError?.message || 'Invalid lease request data.';
  }
  return null;
}

/**
 * POST /api/lease-requests
 * Allows an authenticated farmer to submit a lease request for an available land listing.
 */
export async function createLeaseRequest(req, res) {
  try {
    const {
      landId,
      proposedDuration,
      proposedLeasePrice,
      plannedCrops,
      farmerPhone,
      message,
    } = req.body;

    if (!landId || !mongoose.Types.ObjectId.isValid(landId)) {
      return res.status(400).json({
        success: false,
        message: 'Valid land listing ID is required.',
      });
    }

    const land = await Land.findById(landId);
    if (!land) {
      return res.status(404).json({
        success: false,
        message: 'Land listing not found.',
      });
    }

    if (land.availabilityStatus !== 'available') {
      return res.status(400).json({
        success: false,
        message: 'This land listing is currently not available for leasing.',
      });
    }

    const existingPending = await LeaseRequest.findOne({
      land: land._id,
      farmer: req.user._id,
      status: 'pending',
    });
    if (existingPending) {
      return res.status(409).json({
        success: false,
        message:
          'You already have a pending lease request for this land listing.',
      });
    }

    let parsedPrice;
    if (
      proposedLeasePrice !== undefined &&
      proposedLeasePrice !== null &&
      String(proposedLeasePrice).trim() !== ''
    ) {
      parsedPrice = Number(proposedLeasePrice);
      if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Proposed lease price must be greater than 0.',
        });
      }
    }

    const created = await LeaseRequest.create({
      land: land._id,
      farmer: req.user._id,
      landowner: land.landowner,
      proposedDuration,
      proposedLeasePrice: parsedPrice,
      plannedCrops,
      farmerPhone: farmerPhone || req.user.phone || '',
      message,
    });

    const populated = await LeaseRequest.findById(created._id)
      .populate('land', 'title location totalArea areaUnit expectedLeasePrice pricePeriod availabilityStatus')
      .populate('landowner', 'name');

    return res.status(201).json({
      success: true,
      message: 'Lease request submitted successfully.',
      leaseRequest: populated,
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
      message: 'Server error while submitting lease request.',
    });
  }
}

/**
 * GET /api/lease-requests/my
 * Returns all lease requests submitted by the authenticated farmer.
 */
export async function getMyLeaseRequests(req, res) {
  try {
    const requests = await LeaseRequest.find({ farmer: req.user._id })
      .populate(
        'land',
        'title location totalArea areaUnit expectedLeasePrice pricePeriod leaseDuration images availabilityStatus'
      )
      .populate('landowner', 'name')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: requests.length,
      leaseRequests: requests,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching your lease requests.',
    });
  }
}

/**
 * GET /api/lease-requests/landowner
 * Returns all lease requests for lands owned by the authenticated landowner.
 */
export async function getLandownerLeaseRequests(req, res) {
  try {
    const { status = 'all' } = req.query;
    const allForOwner = await LeaseRequest.find({ landowner: req.user._id })
      .populate(
        'land',
        'title location totalArea areaUnit expectedLeasePrice pricePeriod leaseDuration images availabilityStatus'
      )
      .populate('farmer', 'name email phone')
      .sort({ createdAt: -1 });

    const pending = allForOwner.filter((r) => r.status === 'pending').length;
    const approved = allForOwner.filter((r) => r.status === 'approved').length;
    const rejected = allForOwner.filter((r) => r.status === 'rejected').length;

    const trimmedStatus = String(status).trim().toLowerCase();
    const filtered =
      trimmedStatus && trimmedStatus !== 'all'
        ? allForOwner.filter((r) => r.status === trimmedStatus)
        : allForOwner;

    return res.status(200).json({
      success: true,
      count: filtered.length,
      stats: {
        total: allForOwner.length,
        pending,
        approved,
        rejected,
      },
      leaseRequests: filtered,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching landowner lease requests.',
    });
  }
}

/**
 * PATCH /api/lease-requests/:id/status
 * Allows the owning landowner to approve or reject a pending lease request.
 */
export async function updateLeaseRequestStatus(req, res) {
  try {
    const { id } = req.params;
    const { status, landownerResponse = '' } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid lease request ID.',
      });
    }

    const normalizedStatus = String(status || '').trim().toLowerCase();
    if (!['approved', 'rejected'].includes(normalizedStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be approved or rejected.',
      });
    }

    const leaseRequest = await LeaseRequest.findById(id);
    if (!leaseRequest) {
      return res.status(404).json({
        success: false,
        message: 'Lease request not found.',
      });
    }

    if (leaseRequest.landowner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message:
          'Access denied. You can only manage lease requests for your own land.',
      });
    }

    if (leaseRequest.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `This lease request has already been ${leaseRequest.status}.`,
      });
    }

    const land = await Land.findById(leaseRequest.land);
    if (!land) {
      return res.status(404).json({
        success: false,
        message: 'Associated land listing no longer exists.',
      });
    }

    if (normalizedStatus === 'approved' && land.availabilityStatus !== 'available') {
      return res.status(400).json({
        success: false,
        message: 'This land listing is no longer available to approve.',
      });
    }

    leaseRequest.status = normalizedStatus;
    leaseRequest.landownerResponse = String(landownerResponse).trim();
    leaseRequest.respondedAt = new Date();
    await leaseRequest.save();

    if (normalizedStatus === 'approved') {
      land.availabilityStatus = 'leased';
      await land.save();
    }

    const populated = await LeaseRequest.findById(leaseRequest._id)
      .populate(
        'land',
        'title location totalArea areaUnit expectedLeasePrice pricePeriod leaseDuration images availabilityStatus'
      )
      .populate('farmer', 'name email phone');

    return res.status(200).json({
      success: true,
      message: `Lease request ${normalizedStatus}.`,
      leaseRequest: populated,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while updating lease request status.',
    });
  }
}
