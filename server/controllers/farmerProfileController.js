import FarmerProfile from '../models/FarmerProfile.js';

function normalizePrimaryCrops(input) {
  if (Array.isArray(input)) {
    return [
      ...new Set(
        input
          .map((item) => String(item).trim())
          .filter(Boolean)
      ),
    ];
  }

  if (typeof input === 'string') {
    return [
      ...new Set(
        input
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean)
      ),
    ];
  }

  return [];
}

function extractMongooseErrorMessage(error) {
  if (error?.name === 'ValidationError') {
    const firstError = Object.values(error.errors)[0];
    return firstError?.message || 'Invalid farmer profile data.';
  }
  return null;
}

function buildProfilePayload(body, defaultFarmerName) {
  const payload = {
    farmName: body.farmName,
    farmerName: body.farmerName || defaultFarmerName,
    address: body.address ?? '',
    village: body.village,
    mandal: body.mandal ?? '',
    district: body.district,
    state: body.state,
    totalLandArea:
      body.totalLandArea !== undefined && body.totalLandArea !== ''
        ? Number(body.totalLandArea)
        : body.totalLandArea,
    landAreaUnit: body.landAreaUnit || 'acres',
    soilType: body.soilType,
    irrigationType: body.irrigationType,
    primaryCrops: normalizePrimaryCrops(body.primaryCrops),
    farmingExperience:
      body.farmingExperience !== undefined && body.farmingExperience !== ''
        ? Number(body.farmingExperience)
        : 0,
  };

  if (body.pincode !== undefined && String(body.pincode).trim() !== '') {
    payload.pincode = String(body.pincode).trim();
  }

  if (body.profileImage !== undefined) {
    payload.profileImage = String(body.profileImage).trim();
  }

  return payload;
}

/**
 * POST /api/farmer/profile
 * Creates the authenticated farmer's single farm profile.
 */
export async function createFarmerProfile(req, res) {
  try {
    const existing = await FarmerProfile.findOne({ user: req.user._id });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Farmer profile already exists. Please update your existing profile.',
      });
    }

    const payload = buildProfilePayload(req.body, req.user.name);
    const profile = await FarmerProfile.create({
      ...payload,
      user: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: 'Farmer profile created successfully.',
      profile,
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Farmer profile already exists for this account.',
      });
    }

    const validationMessage = extractMongooseErrorMessage(error);
    if (validationMessage) {
      return res.status(400).json({
        success: false,
        message: validationMessage,
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Server error while creating farmer profile.',
    });
  }
}

/**
 * GET /api/farmer/profile
 * Retrieves the logged-in farmer's own profile.
 */
export async function getFarmerProfile(req, res) {
  try {
    const profile = await FarmerProfile.findOne({
      user: req.user._id,
    }).populate('user', 'name email phone role');

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Farmer profile not found. Please create your farm profile.',
      });
    }

    return res.status(200).json({
      success: true,
      profile,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching farmer profile.',
    });
  }
}

/**
 * PUT /api/farmer/profile
 * Updates the logged-in farmer's own profile.
 */
export async function updateFarmerProfile(req, res) {
  try {
    const profile = await FarmerProfile.findOne({ user: req.user._id });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Farmer profile not found. Please create your profile first.',
      });
    }

    const allowedFields = [
      'farmName',
      'farmerName',
      'address',
      'village',
      'mandal',
      'district',
      'state',
      'pincode',
      'totalLandArea',
      'landAreaUnit',
      'soilType',
      'irrigationType',
      'farmingExperience',
      'profileImage',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (field === 'totalLandArea' || field === 'farmingExperience') {
          profile[field] = Number(req.body[field]);
        } else if (field === 'pincode') {
          const trimmed = String(req.body.pincode).trim();
          profile.pincode = trimmed === '' ? undefined : trimmed;
        } else {
          profile[field] = req.body[field];
        }
      }
    }

    if (req.body.primaryCrops !== undefined) {
      profile.primaryCrops = normalizePrimaryCrops(req.body.primaryCrops);
    }

    await profile.save();

    return res.status(200).json({
      success: true,
      message: 'Farmer profile updated successfully.',
      profile,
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
      message: 'Server error while updating farmer profile.',
    });
  }
}
