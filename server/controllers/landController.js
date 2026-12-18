import mongoose from 'mongoose';
import { deleteLocalLandImage } from '../middleware/uploadMiddleware.js';
import Land from '../models/Land.js';
import LeaseRequest from '../models/LeaseRequest.js';

function cleanupUploadedFiles(files = []) {
  for (const file of files) {
    if (file?.filename) {
      deleteLocalLandImage(`/uploads/lands/${file.filename}`);
    }
  }
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseFacilities(input) {
  if (Array.isArray(input)) {
    return [
      ...new Set(input.map((item) => String(item).trim()).filter(Boolean)),
    ];
  }

  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return [
            ...new Set(parsed.map((item) => String(item).trim()).filter(Boolean)),
          ];
        }
      } catch {
        // Fallback to comma-separated parsing
      }
    }
    return [
      ...new Set(
        trimmed
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean)
      ),
    ];
  }

  return [];
}

function parseLocation(body) {
  let loc = body.location;
  if (typeof loc === 'string') {
    try {
      loc = JSON.parse(loc);
    } catch {
      loc = null;
    }
  }

  const village = body.village ?? loc?.village ?? '';
  const district = body.district ?? loc?.district ?? '';
  const state = body.state ?? loc?.state ?? '';

  return {
    village: String(village).trim(),
    district: String(district).trim(),
    state: String(state).trim(),
  };
}

function parsePositiveNumber(value) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return NaN;
  }
  return Number(value);
}

function parseRetainedImages(input, existingImages = []) {
  if (input === undefined) {
    return null;
  }

  let parsed = input;
  if (typeof input === 'string') {
    try {
      parsed = JSON.parse(input);
    } catch {
      parsed = input ? [input] : [];
    }
  }

  if (!Array.isArray(parsed)) {
    return [];
  }

  const allowedSet = new Set(existingImages);
  return parsed.filter((img) => allowedSet.has(img));
}

function extractMongooseErrorMessage(error) {
  if (error?.name === 'ValidationError') {
    const firstError = Object.values(error.errors)[0];
    return firstError?.message || 'Invalid land listing data.';
  }
  return null;
}

/**
 * GET /api/lands
 * Public land leasing marketplace listing with search and filters.
 */
export async function getPublicLands(req, res) {
  try {
    const {
      search = '',
      soilType = '',
      waterAvailability = '',
      status = 'available',
    } = req.query;

    const query = {};
    const trimmedStatus = String(status).trim().toLowerCase();
    if (trimmedStatus && trimmedStatus !== 'all') {
      query.availabilityStatus = trimmedStatus;
    }

    const trimmedSoil = String(soilType).trim();
    if (trimmedSoil && trimmedSoil.toLowerCase() !== 'all') {
      query.soilType = trimmedSoil;
    }

    const trimmedWater = String(waterAvailability).trim();
    if (trimmedWater && trimmedWater.toLowerCase() !== 'all') {
      query.waterAvailability = trimmedWater;
    }

    const trimmedSearch = String(search).trim();
    if (trimmedSearch) {
      const regex = new RegExp(escapeRegex(trimmedSearch), 'i');
      query.$or = [
        { title: regex },
        { description: regex },
        { 'location.village': regex },
        { 'location.district': regex },
        { 'location.state': regex },
        { soilType: regex },
        { facilities: regex },
      ];
    }

    const lands = await Land.find(query)
      .populate('landowner', 'name')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: lands.length,
      lands,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching land listings.',
    });
  }
}

/**
 * GET /api/lands/public/:id
 * Public single land details endpoint.
 */
export async function getPublicLandById(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid land listing ID.',
      });
    }

    const land = await Land.findById(id).populate('landowner', 'name');
    if (!land) {
      return res.status(404).json({
        success: false,
        message: 'Land listing not found.',
      });
    }

    return res.status(200).json({
      success: true,
      land,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching land details.',
    });
  }
}

/**
 * POST /api/lands
 * Creates a new land listing owned by the authenticated landowner.
 */
export async function createLand(req, res) {
  const uploadedFiles = req.uploadedLandFiles || [];

  try {
    const totalArea = parsePositiveNumber(req.body.totalArea);
    const expectedLeasePrice = parsePositiveNumber(req.body.expectedLeasePrice);

    if (!Number.isFinite(totalArea) || totalArea <= 0) {
      cleanupUploadedFiles(uploadedFiles);
      return res.status(400).json({
        success: false,
        message: 'Total land area must be a positive number greater than 0.',
      });
    }

    if (!Number.isFinite(expectedLeasePrice) || expectedLeasePrice <= 0) {
      cleanupUploadedFiles(uploadedFiles);
      return res.status(400).json({
        success: false,
        message: 'Expected lease price must be greater than 0.',
      });
    }

    const location = parseLocation(req.body);
    const images = uploadedFiles.map(
      (file) => `/uploads/lands/${file.filename}`
    );

    const land = await Land.create({
      landowner: req.user._id,
      title: req.body.title,
      description: req.body.description,
      location,
      totalArea,
      areaUnit: req.body.areaUnit || 'acres',
      soilType: req.body.soilType,
      waterAvailability: req.body.waterAvailability,
      facilities: parseFacilities(req.body.facilities),
      expectedLeasePrice,
      pricePeriod: req.body.pricePeriod || 'per year',
      leaseDuration: req.body.leaseDuration,
      images,
      availabilityStatus: req.body.availabilityStatus || 'available',
    });

    return res.status(201).json({
      success: true,
      message: 'Land listing added successfully.',
      land,
    });
  } catch (error) {
    cleanupUploadedFiles(uploadedFiles);

    const validationMessage = extractMongooseErrorMessage(error);
    if (validationMessage) {
      return res.status(400).json({
        success: false,
        message: validationMessage,
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Server error while creating land listing.',
    });
  }
}

/**
 * GET /api/lands/my
 * Returns all land listings owned by the authenticated landowner.
 */
export async function getMyLands(req, res) {
  try {
    const lands = await Land.find({ landowner: req.user._id }).sort({
      createdAt: -1,
    });

    const available = lands.filter(
      (item) => item.availabilityStatus === 'available'
    ).length;
    const leased = lands.filter(
      (item) => item.availabilityStatus === 'leased'
    ).length;

    return res.status(200).json({
      success: true,
      count: lands.length,
      stats: {
        total: lands.length,
        available,
        leased,
        unavailable: lands.length - available - leased,
      },
      lands,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching your land listings.',
    });
  }
}

/**
 * GET /api/lands/:id
 * Returns a single land listing only if owned by the authenticated landowner.
 */
export async function getLandownerLandById(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid land listing ID.',
      });
    }

    const land = await Land.findById(id);
    if (!land) {
      return res.status(404).json({
        success: false,
        message: 'Land listing not found.',
      });
    }

    if (land.landowner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You do not own this land listing.',
      });
    }

    return res.status(200).json({
      success: true,
      land,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching land listing.',
    });
  }
}

/**
 * PUT /api/lands/:id
 * Updates a land listing owned by the authenticated landowner.
 */
export async function updateLand(req, res) {
  const uploadedFiles = req.uploadedLandFiles || [];

  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      cleanupUploadedFiles(uploadedFiles);
      return res.status(400).json({
        success: false,
        message: 'Invalid land listing ID.',
      });
    }

    const land = await Land.findById(id);
    if (!land) {
      cleanupUploadedFiles(uploadedFiles);
      return res.status(404).json({
        success: false,
        message: 'Land listing not found.',
      });
    }

    if (land.landowner.toString() !== req.user._id.toString()) {
      cleanupUploadedFiles(uploadedFiles);
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only update your own land listings.',
      });
    }

    if (req.body.totalArea !== undefined) {
      const area = parsePositiveNumber(req.body.totalArea);
      if (!Number.isFinite(area) || area <= 0) {
        cleanupUploadedFiles(uploadedFiles);
        return res.status(400).json({
          success: false,
          message: 'Total land area must be a positive number greater than 0.',
        });
      }
      land.totalArea = area;
    }

    if (req.body.expectedLeasePrice !== undefined) {
      const price = parsePositiveNumber(req.body.expectedLeasePrice);
      if (!Number.isFinite(price) || price <= 0) {
        cleanupUploadedFiles(uploadedFiles);
        return res.status(400).json({
          success: false,
          message: 'Expected lease price must be greater than 0.',
        });
      }
      land.expectedLeasePrice = price;
    }

    const directFields = [
      'title',
      'description',
      'areaUnit',
      'soilType',
      'waterAvailability',
      'pricePeriod',
      'leaseDuration',
      'availabilityStatus',
    ];

    for (const field of directFields) {
      if (req.body[field] !== undefined) {
        land[field] = req.body[field];
      }
    }

    if (
      req.body.location !== undefined ||
      req.body.village !== undefined ||
      req.body.district !== undefined ||
      req.body.state !== undefined
    ) {
      const parsedLocation = parseLocation({
        location: req.body.location,
        village: req.body.village ?? land.location?.village,
        district: req.body.district ?? land.location?.district,
        state: req.body.state ?? land.location?.state,
      });
      land.location = parsedLocation;
    }

    if (req.body.facilities !== undefined) {
      land.facilities = parseFacilities(req.body.facilities);
    }

    const retained = parseRetainedImages(req.body.retainedImages, land.images);
    const newUploadedPaths = uploadedFiles.map(
      (file) => `/uploads/lands/${file.filename}`
    );

    let removedImages = [];
    if (retained !== null || newUploadedPaths.length > 0) {
      const baseImages = retained !== null ? retained : land.images;
      const mergedImages = [...baseImages, ...newUploadedPaths].slice(0, 5);
      const mergedSet = new Set(mergedImages);
      removedImages = land.images.filter((img) => !mergedSet.has(img));
      land.images = mergedImages;
    }

    await land.save();

    for (const oldPath of removedImages) {
      deleteLocalLandImage(oldPath);
    }

    return res.status(200).json({
      success: true,
      message: 'Land listing updated successfully.',
      land,
    });
  } catch (error) {
    cleanupUploadedFiles(uploadedFiles);

    const validationMessage = extractMongooseErrorMessage(error);
    if (validationMessage) {
      return res.status(400).json({
        success: false,
        message: validationMessage,
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Server error while updating land listing.',
    });
  }
}

/**
 * DELETE /api/lands/:id
 * Deletes a land listing owned by the authenticated landowner and cleans up images & lease requests.
 */
export async function deleteLand(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid land listing ID.',
      });
    }

    const land = await Land.findById(id);
    if (!land) {
      return res.status(404).json({
        success: false,
        message: 'Land listing not found.',
      });
    }

    if (land.landowner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only delete your own land listings.',
      });
    }

    const imagesToDelete = [...land.images];
    await LeaseRequest.deleteMany({ land: land._id });
    await land.deleteOne();

    for (const imagePath of imagesToDelete) {
      deleteLocalLandImage(imagePath);
    }

    return res.status(200).json({
      success: true,
      message: 'Land listing deleted successfully.',
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while deleting land listing.',
    });
  }
}
