import mongoose from 'mongoose';
import FarmerProfile from '../models/FarmerProfile.js';
import Product, { PRODUCT_CATEGORIES } from '../models/Product.js';

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildFarmMap(profiles) {
  const map = new Map();
  for (const profile of profiles) {
    map.set(profile.user.toString(), {
      farmName: profile.farmName,
      farmerName: profile.farmerName,
      village: profile.village,
      district: profile.district,
      state: profile.state,
    });
  }
  return map;
}

function formatMarketplaceProduct(productDoc, farmInfo = null) {
  const product = productDoc.toObject ? productDoc.toObject() : productDoc;
  const farmerObj =
    product.farmer && typeof product.farmer === 'object'
      ? {
          _id: product.farmer._id,
          name: product.farmer.name,
        }
      : { _id: product.farmer, name: 'Farmer' };

  return {
    ...product,
    farmer: farmerObj,
    farmProfile: farmInfo || null,
  };
}

/**
 * GET /api/products
 * Public marketplace listing of active products with optional search and category filtering.
 */
export async function getMarketplaceProducts(req, res) {
  try {
    const { search = '', category = '' } = req.query;
    const query = { status: 'active' };

    const trimmedCategory = String(category).trim();
    if (trimmedCategory && trimmedCategory.toLowerCase() !== 'all') {
      if (!PRODUCT_CATEGORIES.includes(trimmedCategory)) {
        return res.status(200).json({
          success: true,
          count: 0,
          products: [],
        });
      }
      query.category = trimmedCategory;
    }

    const trimmedSearch = String(search).trim();
    if (trimmedSearch) {
      const regex = new RegExp(escapeRegex(trimmedSearch), 'i');
      query.$or = [
        { name: regex },
        { cropType: regex },
        { description: regex },
        { location: regex },
        { category: regex },
      ];
    }

    const products = await Product.find(query)
      .populate('farmer', 'name')
      .sort({ createdAt: -1 });

    const farmerIds = [
      ...new Set(
        products
          .map((item) => item.farmer?._id?.toString() || item.farmer?.toString())
          .filter(Boolean)
      ),
    ];

    const profiles =
      farmerIds.length > 0
        ? await FarmerProfile.find({ user: { $in: farmerIds } }).select(
            'user farmName farmerName village district state'
          )
        : [];
    const farmMap = buildFarmMap(profiles);

    const formattedProducts = products.map((item) => {
      const farmerId = item.farmer?._id?.toString() || item.farmer?.toString();
      return formatMarketplaceProduct(item, farmMap.get(farmerId) || null);
    });

    return res.status(200).json({
      success: true,
      count: formattedProducts.length,
      products: formattedProducts,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching marketplace products.',
    });
  }
}

/**
 * GET /api/products/public/:id
 * Public marketplace details for a single active product.
 */
export async function getMarketplaceProductById(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID.',
      });
    }

    const product = await Product.findOne({
      _id: id,
      status: 'active',
    }).populate('farmer', 'name');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found or currently unavailable.',
      });
    }

    const farmerId = product.farmer?._id?.toString() || product.farmer?.toString();
    const profile = farmerId
      ? await FarmerProfile.findOne({ user: farmerId }).select(
          'user farmName farmerName village district state soilType irrigationType'
        )
      : null;

    const farmInfo = profile
      ? {
          farmName: profile.farmName,
          farmerName: profile.farmerName,
          village: profile.village,
          district: profile.district,
          state: profile.state,
          soilType: profile.soilType,
          irrigationType: profile.irrigationType,
        }
      : null;

    return res.status(200).json({
      success: true,
      product: formatMarketplaceProduct(product, farmInfo),
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching product details.',
    });
  }
}
