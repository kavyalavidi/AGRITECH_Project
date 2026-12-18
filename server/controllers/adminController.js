import mongoose from 'mongoose';
import { deleteLocalProductImage } from '../middleware/uploadMiddleware.js';
import AgriInfoItem, { AGRI_INFO_SECTIONS } from '../models/AgriInfoItem.js';
import Complaint from '../models/Complaint.js';
import ExpertQuery from '../models/ExpertQuery.js';
import Land, { LAND_AVAILABILITY_STATUSES } from '../models/Land.js';
import LeaseRequest from '../models/LeaseRequest.js';
import Order, { ORDER_STATUSES } from '../models/Order.js';
import Product, { PRODUCT_STATUSES } from '../models/Product.js';
import User, { formatSafeUser } from '../models/User.js';
import { ALL_ROLES } from '../utils/roles.js';

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildStatusCountMap(rows, allowedKeys) {
  const map = {};
  for (const key of allowedKeys) {
    map[key] = 0;
  }
  for (const row of rows) {
    if (Object.prototype.hasOwnProperty.call(map, row._id)) {
      map[row._id] = row.count;
    }
  }
  return map;
}

/**
 * GET /api/admin/stats
 * Aggregates live MongoDB counts across all AgriTech modules.
 */
export async function getAdminDashboardStats(_req, res) {
  try {
    const [
      userRolesRaw,
      activeUsersCount,
      totalUsersCount,
      productStatusRaw,
      outOfStockProductsCount,
      landStatusRaw,
      leaseStatusRaw,
      orderStatusRaw,
      complaintStatusRaw,
      queryStatusRaw,
      totalAgriInfoCount,
      inactiveAgriInfoCount,
    ] = await Promise.all([
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
      User.countDocuments({ isActive: true }),
      User.countDocuments(),
      Product.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Product.countDocuments({ availableQuantity: { $lte: 0 } }),
      Land.aggregate([
        { $group: { _id: '$availabilityStatus', count: { $sum: 1 } } },
      ]),
      LeaseRequest.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Complaint.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      ExpertQuery.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      AgriInfoItem.countDocuments(),
      AgriInfoItem.countDocuments({ isActive: false }),
    ]);

    const usersByRole = buildStatusCountMap(userRolesRaw, ALL_ROLES);
    const productByStatus = buildStatusCountMap(
      productStatusRaw,
      PRODUCT_STATUSES
    );
    const landByStatus = buildStatusCountMap(
      landStatusRaw,
      LAND_AVAILABILITY_STATUSES
    );
    const leaseByStatus = buildStatusCountMap(leaseStatusRaw, [
      'pending',
      'approved',
      'rejected',
    ]);
    const ordersByStatus = buildStatusCountMap(orderStatusRaw, ORDER_STATUSES);
    const complaintsByStatus = buildStatusCountMap(complaintStatusRaw, [
      'open',
      'in_review',
      'resolved',
      'dismissed',
    ]);
    const queriesByStatus = buildStatusCountMap(queryStatusRaw, [
      'pending',
      'answered',
    ]);

    const totalProducts = Object.values(productByStatus).reduce(
      (a, b) => a + b,
      0
    );
    const totalLands = Object.values(landByStatus).reduce((a, b) => a + b, 0);
    const totalLeaseRequests = Object.values(leaseByStatus).reduce(
      (a, b) => a + b,
      0
    );
    const totalOrders = Object.values(ordersByStatus).reduce(
      (a, b) => a + b,
      0
    );
    const totalComplaints = Object.values(complaintsByStatus).reduce(
      (a, b) => a + b,
      0
    );
    const totalQueries = Object.values(queriesByStatus).reduce(
      (a, b) => a + b,
      0
    );

    return res.status(200).json({
      success: true,
      stats: {
        users: {
          total: totalUsersCount,
          active: activeUsersCount,
          inactive: totalUsersCount - activeUsersCount,
          byRole: usersByRole,
        },
        products: {
          total: totalProducts,
          active: productByStatus.active,
          inactive: productByStatus.inactive,
          outOfStock: outOfStockProductsCount,
        },
        lands: {
          total: totalLands,
          available: landByStatus.available,
          leased: landByStatus.leased,
          unavailable: landByStatus.unavailable,
        },
        leaseRequests: {
          total: totalLeaseRequests,
          ...leaseByStatus,
        },
        orders: {
          total: totalOrders,
          byStatus: ordersByStatus,
        },
        complaints: {
          total: totalComplaints,
          ...complaintsByStatus,
        },
        expertQueries: {
          total: totalQueries,
          ...queriesByStatus,
        },
        agriInfo: {
          total: totalAgriInfoCount,
          active: totalAgriInfoCount - inactiveAgriInfoCount,
          inactive: inactiveAgriInfoCount,
        },
      },
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while loading administrator statistics.',
    });
  }
}

/**
 * GET /api/admin/users
 * Lists all users without password hashes, supporting search and role/status filters.
 */
export async function getAdminUsers(req, res) {
  try {
    const { search = '', role = 'all', status = 'all' } = req.query;
    const query = {};

    const trimmedRole = String(role).trim().toLowerCase();
    if (trimmedRole && trimmedRole !== 'all') {
      if (!ALL_ROLES.includes(trimmedRole)) {
        return res.status(200).json({ success: true, count: 0, users: [] });
      }
      query.role = trimmedRole;
    }

    const trimmedStatus = String(status).trim().toLowerCase();
    if (trimmedStatus === 'active') query.isActive = true;
    if (trimmedStatus === 'inactive') query.isActive = false;

    const trimmedSearch = String(search).trim();
    if (trimmedSearch) {
      const regex = new RegExp(escapeRegex(trimmedSearch), 'i');
      query.$or = [{ name: regex }, { email: regex }, { role: regex }];
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: users.length,
      users: users.map(formatSafeUser),
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching users.',
    });
  }
}

/**
 * PATCH /api/admin/users/:id/status
 * Activates or deactivates a user account while preventing self-deactivation.
 */
export async function updateAdminUserStatus(req, res) {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID.',
      });
    }

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isActive boolean value is required.',
      });
    }

    if (id === req.user._id.toString() && !isActive) {
      return res.status(400).json({
        success: false,
        message: 'Administrators cannot deactivate their own active account.',
      });
    }

    const user = await User.findById(id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    if (user.role === 'admin' && id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Administrators cannot alter their own active admin access.',
      });
    }

    user.isActive = isActive;
    await user.save();

    return res.status(200).json({
      success: true,
      message: `User account ${isActive ? 'activated' : 'deactivated'}.`,
      user: formatSafeUser(user),
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while updating user account status.',
    });
  }
}

/**
 * GET /api/admin/products
 * Lists all farmer product listings with search and category/status/stock filters.
 */
export async function getAdminProducts(req, res) {
  try {
    const {
      search = '',
      category = 'all',
      status = 'all',
      stock = 'all',
    } = req.query;

    const products = await Product.find()
      .populate('farmer', 'name email phone')
      .sort({ createdAt: -1 });

    const trimmedSearch = String(search).trim();
    const regex = trimmedSearch
      ? new RegExp(escapeRegex(trimmedSearch), 'i')
      : null;
    const trimmedCategory = String(category).trim();
    const trimmedStatus = String(status).trim().toLowerCase();
    const trimmedStock = String(stock).trim().toLowerCase();

    const filtered = products.filter((item) => {
      if (
        trimmedCategory &&
        trimmedCategory.toLowerCase() !== 'all' &&
        item.category !== trimmedCategory
      ) {
        return false;
      }
      if (trimmedStatus && trimmedStatus !== 'all' && item.status !== trimmedStatus) {
        return false;
      }
      if (trimmedStock === 'in_stock' && item.availableQuantity <= 0) {
        return false;
      }
      if (trimmedStock === 'out_of_stock' && item.availableQuantity > 0) {
        return false;
      }
      if (regex) {
        const matched =
          regex.test(item.name) ||
          regex.test(item.cropType) ||
          regex.test(item.location) ||
          regex.test(item.farmer?.name || '') ||
          regex.test(item.farmer?.email || '');
        if (!matched) return false;
      }
      return true;
    });

    return res.status(200).json({
      success: true,
      count: filtered.length,
      products: filtered,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching products.',
    });
  }
}

/**
 * PATCH /api/admin/products/:id/status
 * Allows admin to activate or deactivate a product listing.
 */
export async function updateAdminProductStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID.',
      });
    }

    const normalized = String(status || '').trim().toLowerCase();
    if (!PRODUCT_STATUSES.includes(normalized)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be active or inactive.',
      });
    }

    const product = await Product.findById(id).populate(
      'farmer',
      'name email phone'
    );
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    product.status = normalized;
    await product.save();

    return res.status(200).json({
      success: true,
      message: `Product listing marked as ${normalized}.`,
      product,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while updating product status.',
    });
  }
}

/**
 * DELETE /api/admin/products/:id
 * Allows admin to remove an inappropriate product listing and clean up its local images.
 */
export async function deleteAdminProduct(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID.',
      });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    const imagesToDelete = [...product.images];
    await product.deleteOne();

    for (const imgPath of imagesToDelete) {
      deleteLocalProductImage(imgPath);
    }

    return res.status(200).json({
      success: true,
      message: 'Product listing removed.',
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while removing product listing.',
    });
  }
}

/**
 * GET /api/admin/lands
 * Lists all agricultural land listings with search, status, and soil filters.
 */
export async function getAdminLands(req, res) {
  try {
    const { search = '', status = 'all', soilType = 'all' } = req.query;

    const lands = await Land.find()
      .populate('landowner', 'name email phone')
      .sort({ createdAt: -1 });

    const trimmedSearch = String(search).trim();
    const regex = trimmedSearch
      ? new RegExp(escapeRegex(trimmedSearch), 'i')
      : null;
    const trimmedStatus = String(status).trim().toLowerCase();
    const trimmedSoil = String(soilType).trim();

    const filtered = lands.filter((land) => {
      if (
        trimmedStatus &&
        trimmedStatus !== 'all' &&
        land.availabilityStatus !== trimmedStatus
      ) {
        return false;
      }
      if (
        trimmedSoil &&
        trimmedSoil.toLowerCase() !== 'all' &&
        land.soilType !== trimmedSoil
      ) {
        return false;
      }
      if (regex) {
        const matched =
          regex.test(land.title) ||
          regex.test(land.location?.village || '') ||
          regex.test(land.location?.district || '') ||
          regex.test(land.location?.state || '') ||
          regex.test(land.landowner?.name || '') ||
          regex.test(land.landowner?.email || '');
        if (!matched) return false;
      }
      return true;
    });

    return res.status(200).json({
      success: true,
      count: filtered.length,
      lands: filtered,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching land listings.',
    });
  }
}

/**
 * PATCH /api/admin/lands/:id/status
 * Allows admin to update a land listing's availabilityStatus without touching lease requests.
 */
export async function updateAdminLandStatus(req, res) {
  try {
    const { id } = req.params;
    const { availabilityStatus } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid land listing ID.',
      });
    }

    const normalized = String(availabilityStatus || '').trim().toLowerCase();
    if (!LAND_AVAILABILITY_STATUSES.includes(normalized)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be available, leased, or unavailable.',
      });
    }

    const land = await Land.findById(id).populate(
      'landowner',
      'name email phone'
    );
    if (!land) {
      return res.status(404).json({
        success: false,
        message: 'Land listing not found.',
      });
    }

    land.availabilityStatus = normalized;
    await land.save();

    return res.status(200).json({
      success: true,
      message: `Land listing marked as ${normalized}.`,
      land,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while updating land status.',
    });
  }
}

/**
 * GET /api/admin/orders
 * Lists all platform orders with search by order ID, customer, seller, or product name.
 */
export async function getAdminOrders(req, res) {
  try {
    const { search = '', status = 'all' } = req.query;

    const orders = await Order.find()
      .populate('customer', 'name email phone')
      .populate('items.seller', 'name email')
      .sort({ createdAt: -1 });

    const trimmedStatus = String(status).trim().toLowerCase();
    const trimmedSearch = String(search).trim();
    const regex = trimmedSearch
      ? new RegExp(escapeRegex(trimmedSearch), 'i')
      : null;

    const filtered = orders.filter((order) => {
      if (trimmedStatus && trimmedStatus !== 'all' && order.status !== trimmedStatus) {
        return false;
      }
      if (regex) {
        const orderIdMatch = regex.test(order._id.toString());
        const customerMatch =
          regex.test(order.customer?.name || '') ||
          regex.test(order.customer?.email || '');
        const itemOrSellerMatch = order.items.some(
          (item) =>
            regex.test(item.name || '') ||
            regex.test(item.seller?.name || '') ||
            regex.test(item.seller?.email || '')
        );
        if (!orderIdMatch && !customerMatch && !itemOrSellerMatch) {
          return false;
        }
      }
      return true;
    });

    return res.status(200).json({
      success: true,
      count: filtered.length,
      orders: filtered,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching orders.',
    });
  }
}

/**
 * PATCH /api/admin/orders/:id/status
 * Allows admin to update an order's fulfillment status.
 */
export async function updateAdminOrderStatus(req, res) {
  try {
    const { id } = req.params;
    const { status, statusNotes } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID.',
      });
    }

    const normalized = String(status || '').trim().toLowerCase();
    if (!ORDER_STATUSES.includes(normalized)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order status.',
      });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    const prevStatus = order.status;

    if (prevStatus !== 'cancelled' && normalized === 'cancelled') {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { availableQuantity: item.quantity },
        });
      }
    } else if (prevStatus === 'cancelled' && normalized !== 'cancelled') {
      for (const item of order.items) {
        const prod = await Product.findById(item.product);
        if (!prod || prod.availableQuantity < item.quantity) {
          return res.status(400).json({
            success: false,
            message: `Insufficient stock to reactivate order for "${item.name}".`,
          });
        }
      }
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { availableQuantity: -item.quantity },
        });
      }
    }

    order.status = normalized;
    if (statusNotes !== undefined) {
      order.statusNotes = String(statusNotes).trim();
    }
    await order.save();

    const populated = await Order.findById(order._id)
      .populate('customer', 'name email phone')
      .populate('items.seller', 'name email');

    return res.status(200).json({
      success: true,
      message: `Order status updated to ${normalized}.`,
      order: populated,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while updating order status.',
    });
  }
}

/**
 * GET /api/admin/expert-queries
 * Read-only monitoring endpoint for administrators to oversee farmer-expert query activity.
 */
export async function getAdminExpertQueries(req, res) {
  try {
    const { status = 'all', category = 'all', search = '' } = req.query;

    const allQueries = await ExpertQuery.find()
      .populate('farmer', 'name email phone')
      .populate('expert', 'name email')
      .sort({ createdAt: -1 });

    const answered = allQueries.filter((q) => q.status === 'answered').length;

    const trimmedStatus = String(status).trim().toLowerCase();
    const trimmedCategory = String(category).trim();
    const trimmedSearch = String(search).trim();
    const regex = trimmedSearch
      ? new RegExp(escapeRegex(trimmedSearch), 'i')
      : null;

    const filtered = allQueries.filter((q) => {
      if (trimmedStatus && trimmedStatus !== 'all' && q.status !== trimmedStatus) {
        return false;
      }
      if (
        trimmedCategory &&
        trimmedCategory.toLowerCase() !== 'all' &&
        q.category !== trimmedCategory
      ) {
        return false;
      }
      if (regex) {
        const matched =
          regex.test(q.subject) ||
          regex.test(q.question) ||
          regex.test(q.cropName || '') ||
          regex.test(q.farmer?.name || '') ||
          regex.test(q.expert?.name || '');
        if (!matched) return false;
      }
      return true;
    });

    return res.status(200).json({
      success: true,
      count: filtered.length,
      stats: {
        total: allQueries.length,
        pending: allQueries.length - answered,
        answered,
      },
      queries: filtered,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching expert queries.',
    });
  }
}

/**
 * GET /api/admin/agri-info
 * Lists all Agricultural Information Hub records (active & inactive) for admin content management.
 */
export async function getAdminAgriInfo(req, res) {
  try {
    const { section = 'all', status = 'all', search = '' } = req.query;
    const query = {};

    const trimmedSection = String(section).trim();
    if (trimmedSection && trimmedSection !== 'all') {
      if (!AGRI_INFO_SECTIONS.includes(trimmedSection)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid agricultural information section.',
        });
      }
      query.section = trimmedSection;
    }

    const trimmedStatus = String(status).trim().toLowerCase();
    if (trimmedStatus === 'active') query.isActive = { $ne: false };
    if (trimmedStatus === 'inactive') query.isActive = false;

    const trimmedSearch = String(search).trim();
    if (trimmedSearch) {
      const regex = new RegExp(escapeRegex(trimmedSearch), 'i');
      query.$or = [
        { title: regex },
        { category: regex },
        { summary: regex },
        { tags: regex },
      ];
    }

    const items = await AgriInfoItem.find(query).sort({ section: 1, title: 1 });

    return res.status(200).json({
      success: true,
      count: items.length,
      items,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching agricultural content.',
    });
  }
}

function normalizeAgriInfoSampleFields(section, isSampleData, dataLabel) {
  // Weather and market prices must ALWAYS keep explicit Sample / Demo labels
  if (section === 'weather') {
    const label = String(dataLabel || '').trim();
    return {
      isSampleData: true,
      dataLabel: /sample|demo/i.test(label)
        ? label
        : 'Sample / Demo Weather Data (Not Live)',
    };
  }
  if (section === 'market_prices') {
    const label = String(dataLabel || '').trim();
    return {
      isSampleData: true,
      dataLabel: /sample|demo/i.test(label)
        ? label
        : 'Sample / Demo Price Data (Not Live)',
    };
  }
  return {
    isSampleData: isSampleData !== undefined ? Boolean(isSampleData) : true,
    dataLabel: String(dataLabel || '').trim() || 'Reference Guide',
  };
}

/**
 * POST /api/admin/agri-info
 * Creates a new Agricultural Information Hub record.
 */
export async function createAdminAgriInfo(req, res) {
  try {
    const {
      section,
      title,
      category,
      summary,
      isSampleData,
      dataLabel,
      tags = [],
      details = {},
      isActive = true,
    } = req.body;

    if (!AGRI_INFO_SECTIONS.includes(section)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid agricultural information section.',
      });
    }

    if (!title || !category || !summary) {
      return res.status(400).json({
        success: false,
        message: 'Title, category, and summary are required.',
      });
    }

    const normalizedTags = Array.isArray(tags)
      ? tags.map((t) => String(t).trim()).filter(Boolean)
      : String(tags)
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean);

    const sampleMeta = normalizeAgriInfoSampleFields(
      section,
      isSampleData,
      dataLabel
    );

    const item = await AgriInfoItem.create({
      section,
      title: String(title).trim(),
      category: String(category).trim(),
      summary: String(summary).trim(),
      isSampleData: sampleMeta.isSampleData,
      dataLabel: sampleMeta.dataLabel,
      tags: normalizedTags,
      details: details && typeof details === 'object' ? details : {},
      isActive: Boolean(isActive),
    });

    return res.status(201).json({
      success: true,
      message: 'Agricultural information entry created.',
      item,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while creating agricultural information.',
    });
  }
}

/**
 * PUT /api/admin/agri-info/:id
 * Updates an existing Agricultural Information Hub record without deleting seeded items.
 */
export async function updateAdminAgriInfo(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid agricultural info item ID.',
      });
    }

    const item = await AgriInfoItem.findById(id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Agricultural information item not found.',
      });
    }

    const nextSection = req.body.section || item.section;
    if (!AGRI_INFO_SECTIONS.includes(nextSection)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid agricultural information section.',
      });
    }

    item.section = nextSection;
    if (req.body.title !== undefined) item.title = String(req.body.title).trim();
    if (req.body.category !== undefined) {
      item.category = String(req.body.category).trim();
    }
    if (req.body.summary !== undefined) {
      item.summary = String(req.body.summary).trim();
    }
    if (req.body.tags !== undefined) {
      item.tags = Array.isArray(req.body.tags)
        ? req.body.tags.map((t) => String(t).trim()).filter(Boolean)
        : String(req.body.tags)
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean);
    }
    if (req.body.details !== undefined && typeof req.body.details === 'object') {
      item.details = req.body.details;
    }
    if (req.body.isActive !== undefined) {
      item.isActive = Boolean(req.body.isActive);
    }

    const sampleMeta = normalizeAgriInfoSampleFields(
      nextSection,
      req.body.isSampleData ?? item.isSampleData,
      req.body.dataLabel ?? item.dataLabel
    );
    item.isSampleData = sampleMeta.isSampleData;
    item.dataLabel = sampleMeta.dataLabel;

    await item.save();

    return res.status(200).json({
      success: true,
      message: 'Agricultural information entry updated.',
      item,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while updating agricultural information.',
    });
  }
}

/**
 * PATCH /api/admin/agri-info/:id/status
 * Activates or deactivates an Agricultural Information Hub entry.
 */
export async function updateAdminAgriInfoStatus(req, res) {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid agricultural info item ID.',
      });
    }

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isActive boolean value is required.',
      });
    }

    const item = await AgriInfoItem.findById(id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Agricultural information item not found.',
      });
    }

    item.isActive = isActive;
    await item.save();

    return res.status(200).json({
      success: true,
      message: `Content entry ${isActive ? 'activated' : 'deactivated'}.`,
      item,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while updating content status.',
    });
  }
}

/**
 * DELETE /api/admin/agri-info/:id
 * Allows admin to remove an Agricultural Information Hub entry.
 */
export async function deleteAdminAgriInfo(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid agricultural info item ID.',
      });
    }

    const item = await AgriInfoItem.findById(id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Agricultural information item not found.',
      });
    }

    await item.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Agricultural information entry deleted.',
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while deleting content entry.',
    });
  }
}
