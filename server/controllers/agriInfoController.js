import mongoose from 'mongoose';
import { seedAgriInfoIfEmpty } from '../data/agriInfoSeed.js';
import AgriInfoItem, { AGRI_INFO_SECTIONS } from '../models/AgriInfoItem.js';

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * GET /api/agri-info
 * Fetches Agricultural Information Hub items with optional section, category, and search filters.
 */
export async function getAgriInfoItems(req, res) {
  try {
    await seedAgriInfoIfEmpty();

    const { section = '', category = '', search = '' } = req.query;
    const query = { isActive: { $ne: false } };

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

    const trimmedCategory = String(category).trim();
    if (trimmedCategory && trimmedCategory.toLowerCase() !== 'all') {
      query.category = trimmedCategory;
    }

    const trimmedSearch = String(search).trim();
    if (trimmedSearch) {
      const regex = new RegExp(escapeRegex(trimmedSearch), 'i');
      query.$or = [
        { title: regex },
        { category: regex },
        { summary: regex },
        { tags: regex },
        { 'details.region': regex },
        { 'details.commodity': regex },
        { 'details.sampleMarket': regex },
        { 'details.targetCrops': regex },
      ];
    }

    const [items, sectionCountsRaw, categories] = await Promise.all([
      AgriInfoItem.find(query).sort({ section: 1, title: 1 }),
      AgriInfoItem.aggregate([
        { $match: { isActive: { $ne: false } } },
        { $group: { _id: '$section', count: { $sum: 1 } } },
      ]),
      AgriInfoItem.distinct(
        'category',
        query.section
          ? { section: query.section, isActive: { $ne: false } }
          : { isActive: { $ne: false } }
      ),
    ]);

    const sectionCounts = {};
    for (const sec of AGRI_INFO_SECTIONS) {
      sectionCounts[sec] = 0;
    }
    for (const row of sectionCountsRaw) {
      sectionCounts[row._id] = row.count;
    }

    return res.status(200).json({
      success: true,
      count: items.length,
      sectionCounts,
      categories: categories.sort(),
      items,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching agricultural information.',
    });
  }
}

/**
 * GET /api/agri-info/recommendations
 * Returns tailored crop recommendations from MongoDB based on season, soilType, and water availability.
 */
export async function getCropRecommendations(req, res) {
  try {
    await seedAgriInfoIfEmpty();

    const { season = '', soilType = '', water = '' } = req.query;
    const crops = await AgriInfoItem.find({
      section: 'crops',
      isActive: { $ne: false },
    }).sort({
      title: 1,
    });

    const normSeason = String(season).trim();
    const normSoil = String(soilType).trim();
    const normWater = String(water).trim();

    const waterRank = { Low: 1, Medium: 2, High: 3 };

    const recommendations = crops
      .map((crop) => {
        const d = crop.details || {};
        const seasons = Array.isArray(d.seasons) ? d.seasons : [];
        const soils = Array.isArray(d.soilTypes) ? d.soilTypes : [];
        const cropWater = d.waterRequirement || 'Medium';

        let score = 0;
        const matchReasons = [];

        if (normSeason) {
          if (seasons.includes(normSeason)) {
            score += 3;
            matchReasons.push(`Suitable for ${normSeason} season`);
          } else {
            return null;
          }
        }

        if (normSoil) {
          if (soils.includes(normSoil)) {
            score += 3;
            matchReasons.push(`Thrives in ${normSoil} soil`);
          } else {
            return null;
          }
        }

        if (normWater) {
          const requestedLevel = waterRank[normWater] || 2;
          const cropLevel = waterRank[cropWater] || 2;
          if (cropLevel <= requestedLevel) {
            score += cropLevel === requestedLevel ? 2 : 1;
            matchReasons.push(`${cropWater} water requirement fits ${normWater} availability`);
          } else {
            return null;
          }
        }

        return {
          ...crop.toObject(),
          score,
          matchReasons,
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));

    return res.status(200).json({
      success: true,
      count: recommendations.length,
      filters: {
        season: normSeason || 'Any',
        soilType: normSoil || 'Any',
        water: normWater || 'Any',
      },
      recommendations,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while generating crop recommendations.',
    });
  }
}

/**
 * GET /api/agri-info/:id
 * Returns a single Agricultural Information Hub entry by ID.
 */
export async function getAgriInfoById(req, res) {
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

    return res.status(200).json({
      success: true,
      item,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching agricultural information item.',
    });
  }
}
