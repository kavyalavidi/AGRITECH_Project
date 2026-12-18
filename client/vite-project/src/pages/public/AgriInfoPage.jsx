import { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CloudSun,
  Compass,
  Droplets,
  FlaskConical,
  IndianRupee,
  Info,
  Landmark,
  Lightbulb,
  Loader2,
  Search,
  ShieldCheck,
  Sprout,
  Tag,
  Thermometer,
  Wind,
  X,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import {
  getAgriInfoRequest,
  getCropRecommendationsRequest,
} from '../../services/agriInfoService';
import { SOIL_TYPES } from '../../utils/farmerConstants';

const SECTIONS = [
  {
    key: 'crops',
    label: 'Crops & Recommendations',
    icon: Sprout,
    description:
      'Crop profiles, sowing & harvest guidance, and a season/soil/water crop recommender.',
  },
  {
    key: 'weather',
    label: 'Weather (Sample)',
    icon: CloudSun,
    description:
      'Sample regional weather snapshots and seasonal field-care advisories (not live weather).',
  },
  {
    key: 'market_prices',
    label: 'Market Prices (Sample)',
    icon: IndianRupee,
    description:
      'Sample mandi benchmark prices for reference only (not live market feeds).',
  },
  {
    key: 'tips',
    label: 'Farming Tips',
    icon: Lightbulb,
    description:
      'Practical soil health, drip irrigation, IPM, and post-harvest storage resources.',
  },
  {
    key: 'inputs',
    label: 'Fertilizers & Pesticides',
    icon: FlaskConical,
    description:
      'Organic inputs, NPK usage guidance, bio-pesticides, and spray safety precautions.',
  },
  {
    key: 'schemes',
    label: 'Govt Schemes',
    icon: Landmark,
    description:
      'Overview of key government agricultural support, insurance, credit, and irrigation programs.',
  },
];

const SEASONS = ['Kharif', 'Rabi', 'Zaid'];
const WATER_LEVELS = ['Low', 'Medium', 'High'];

/**
 * Agricultural Information Hub dashboard covering all 6 Task 7 knowledge modules
 * with search, category filters, interactive crop recommendations, and explicit sample-data labels.
 */
function AgriInfoPage() {
  const [activeSection, setActiveSection] = useState('crops');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [sectionCounts, setSectionCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Crop Recommendation Finder state
  const [recFilters, setRecFilters] = useState({
    season: '',
    soilType: '',
    water: '',
  });
  const [recResults, setRecResults] = useState(null);
  const [recLoading, setRecLoading] = useState(false);
  const [recError, setRecError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;

    async function loadSectionItems() {
      setLoading(true);
      setError('');
      try {
        const data = await getAgriInfoRequest({
          section: activeSection,
          category: selectedCategory,
          search: debouncedSearch,
        });
        if (active) {
          setItems(data.items || []);
          setCategories(data.categories || []);
          setSectionCounts(data.sectionCounts || {});
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              'Unable to load agricultural information right now.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadSectionItems();

    return () => {
      active = false;
    };
  }, [activeSection, selectedCategory, debouncedSearch]);

  const handleSectionChange = (sectionKey) => {
    setActiveSection(sectionKey);
    setSelectedCategory('All');
    setSearchInput('');
    setDebouncedSearch('');
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setSelectedCategory('All');
  };

  const handleRecommend = async (e) => {
    e.preventDefault();
    setRecLoading(true);
    setRecError('');
    try {
      const data = await getCropRecommendationsRequest(recFilters);
      setRecResults(data.recommendations || []);
    } catch (err) {
      setRecError(
        err.response?.data?.message || 'Unable to generate crop recommendations.'
      );
    } finally {
      setRecLoading(false);
    }
  };

  const handleClearRecommendations = () => {
    setRecFilters({ season: '', soilType: '', water: '' });
    setRecResults(null);
    setRecError('');
  };

  const currentSectionMeta =
    SECTIONS.find((s) => s.key === activeSection) || SECTIONS[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-lime-50 p-6 sm:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <StatusBadge variant="green">
              <BookOpen className="h-3.5 w-3.5" />
              Farmer Knowledge & Advisory Hub
            </StatusBadge>
            <h1 className="mt-3 text-2xl sm:text-3xl font-bold text-slate-900">
              Agricultural Information Hub
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-600">
              Explore crop guides, recommendations, sample weather advisories,
              sample market benchmarks, soil &amp; input guides, and government
              agricultural schemes.
            </p>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 max-w-md">
            <div className="flex items-center gap-1.5 font-semibold">
              <Info className="h-4 w-4 shrink-0 text-amber-700" />
              Sample / Demo Reference Notice
            </div>
            <p className="mt-1 leading-relaxed text-amber-800">
              Weather snapshots and mandi prices shown here are clearly labeled{' '}
              <strong>Sample / Demo Data</strong> and are not live feeds.
              Verify local forecasts (IMD) and live mandi rates (e-NAM) before
              making field or sales decisions.
            </p>
          </div>
        </div>
      </div>

      {/* 6-Module Navigation Cards / Tabs */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SECTIONS.map((sec) => {
          const Icon = sec.icon;
          const isActive = activeSection === sec.key;
          const count = sectionCounts[sec.key];

          return (
            <button
              key={sec.key}
              type="button"
              onClick={() => handleSectionChange(sec.key)}
              className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-all ${
                isActive
                  ? 'border-emerald-500 bg-emerald-50/80 shadow-xs ring-2 ring-emerald-200'
                  : 'border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/30'
              }`}
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  isActive
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900">
                    {sec.label}
                  </span>
                  {count !== undefined && (
                    <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-emerald-800 border border-emerald-200">
                      {count}
                    </span>
                  )}
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                  {sec.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive Crop Recommendation Finder (visible on Crops tab) */}
      {activeSection === 'crops' && (
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-white p-5 sm:p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-2">
              <Compass className="h-5 w-5 text-emerald-600" />
              <h2 className="text-lg font-bold text-slate-900">
                Crop Recommendation Finder
              </h2>
            </div>
            <StatusBadge variant="amber">Reference Matching Tool</StatusBadge>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            Select your growing season, soil type, and water availability to
            view suitable crop guides from our database.
          </p>

          <form
            onSubmit={handleRecommend}
            className="mt-4 grid gap-3 sm:grid-cols-4 items-end"
          >
            <div>
              <label
                htmlFor="rec-season"
                className="block text-xs font-medium text-slate-700"
              >
                Season
              </label>
              <select
                id="rec-season"
                value={recFilters.season}
                onChange={(e) =>
                  setRecFilters((prev) => ({ ...prev, season: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
              >
                <option value="">Any Season</option>
                {SEASONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="rec-soil"
                className="block text-xs font-medium text-slate-700"
              >
                Soil Type
              </label>
              <select
                id="rec-soil"
                value={recFilters.soilType}
                onChange={(e) =>
                  setRecFilters((prev) => ({
                    ...prev,
                    soilType: e.target.value,
                  }))
                }
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
              >
                <option value="">Any Soil Type</option>
                {SOIL_TYPES.filter((s) => s !== 'Other').map((soil) => (
                  <option key={soil} value={soil}>
                    {soil}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="rec-water"
                className="block text-xs font-medium text-slate-700"
              >
                Water Availability
              </label>
              <select
                id="rec-water"
                value={recFilters.water}
                onChange={(e) =>
                  setRecFilters((prev) => ({ ...prev, water: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
              >
                <option value="">Any Water Level</option>
                {WATER_LEVELS.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={recLoading}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors"
              >
                {recLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                Find Crops
              </button>
              {recResults !== null && (
                <button
                  type="button"
                  onClick={handleClearRecommendations}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Clear
                </button>
              )}
            </div>
          </form>

          {recError && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{recError}</span>
            </div>
          )}

          {recResults !== null && (
            <div className="mt-5 border-t border-slate-100 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
                Recommended Crops ({recResults.length})
              </p>
              {recResults.length === 0 ? (
                <p className="mt-2 text-sm text-slate-600">
                  No reference crops matched that exact combination. Try
                  broadening soil type or increasing water availability.
                </p>
              ) : (
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {recResults.map((rec) => (
                    <div
                      key={rec._id}
                      className="rounded-xl border border-emerald-200 bg-[#f8faf8] p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold text-slate-900">
                          {rec.title}
                        </h3>
                        <StatusBadge variant="green">
                          {rec.details?.waterRequirement || 'Medium'} Water
                        </StatusBadge>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        {rec.summary}
                      </p>
                      {rec.matchReasons?.length > 0 && (
                        <ul className="mt-2 space-y-1 text-[11px] text-emerald-800">
                          {rec.matchReasons.map((reason) => (
                            <li key={reason}>• {reason}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Search & Category Filter Bar */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {currentSectionMeta.label}
            </h2>
            <p className="text-xs text-slate-500">
              {currentSectionMeta.description}
            </p>
          </div>
          {(searchInput || selectedCategory !== 'All') && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="self-start sm:self-auto rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Reset Filters
            </button>
          )}
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={`Search ${currentSectionMeta.label.toLowerCase()}...`}
            aria-label="Search agricultural information"
            className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-9 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {categories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 mr-1">
              <Tag className="h-3.5 w-3.5 text-emerald-600" />
              Category:
            </span>
            {['All', ...categories].map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    isSelected
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'border border-slate-200 bg-[#f8faf8] text-slate-700 hover:border-emerald-300 hover:bg-emerald-50'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Section-specific Sample / Demo Disclaimers */}
      {activeSection === 'weather' && (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs sm:text-sm text-amber-900">
          <CloudSun className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
          <span>
            <strong>Sample / Demo Weather Data:</strong> These regional cards
            show illustrative seasonal weather profiles and field advisories
            only—not live meteorological readings.
          </span>
        </div>
      )}

      {activeSection === 'market_prices' && (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs sm:text-sm text-amber-900">
          <IndianRupee className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
          <span>
            <strong>Sample / Demo Market Prices:</strong> Rates below are
            illustrative sample benchmarks and are not live mandi quotes. Always
            verify current prices on official e-NAM or state APMC portals.
          </span>
        </div>
      )}

      {error && (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Section Content */}
      {loading ? (
        <div className="flex min-h-[34vh] items-center justify-center">
          <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Loading {currentSectionMeta.label}...</span>
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-emerald-100 bg-white p-10 text-center shadow-xs">
          <BookOpen className="mx-auto h-10 w-10 text-emerald-600" />
          <h3 className="mt-4 text-lg font-semibold text-slate-900">
            No Matching Records
          </h3>
          <p className="mt-2 text-sm text-slate-600">
            Try clearing your search term or selecting a different category.
          </p>
        </div>
      ) : activeSection === 'market_prices' ? (
        /* Market Prices Responsive Table + Cards */
        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-[#f8faf8] text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-5 py-3.5">Commodity (Sample)</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Sample Mandi</th>
                  <th className="px-5 py-3.5">Sample Min–Max</th>
                  <th className="px-5 py-3.5">Sample Modal</th>
                  <th className="px-5 py-3.5">Trend &amp; Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => {
                  const d = item.details || {};
                  return (
                    <tr key={item._id} className="hover:bg-emerald-50/30">
                      <td className="px-5 py-4">
                        <div className="font-bold text-slate-900">
                          {d.commodity || item.title}
                        </div>
                        <span className="mt-1 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                          {item.dataLabel}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge variant="green">
                          {item.category}
                        </StatusBadge>
                      </td>
                      <td className="px-5 py-4 text-slate-700">
                        {d.sampleMarket}
                      </td>
                      <td className="px-5 py-4 text-slate-700">
                        ₹{d.minPrice} – ₹{d.maxPrice}{' '}
                        <span className="text-xs text-slate-500">
                          ({d.unit})
                        </span>
                      </td>
                      <td className="px-5 py-4 font-bold text-emerald-700">
                        ₹{d.modalPrice}{' '}
                        <span className="text-xs font-normal text-slate-500">
                          {d.unit}
                        </span>
                      </td>
                      <td className="px-5 py-4 max-w-xs">
                        <StatusBadge variant="amber">{d.trend}</StatusBadge>
                        <p className="mt-1 text-xs text-slate-500">{d.note}</p>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Card Grid for Crops, Weather, Tips, Inputs, and Schemes */
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {items.map((item) => {
            const d = item.details || {};

            return (
              <div
                key={item._id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusBadge variant="green">{item.category}</StatusBadge>
                  <StatusBadge variant={item.isSampleData ? 'amber' : 'slate'}>
                    {item.dataLabel}
                  </StatusBadge>
                </div>

                <h3 className="mt-3 text-lg font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  {item.summary}
                </p>

                {/* Crops Section Details */}
                {item.section === 'crops' && (
                  <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-xs sm:text-sm">
                    <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#f8faf8] p-3">
                      <div>
                        <span className="block text-[11px] text-slate-500">
                          Seasons
                        </span>
                        <span className="font-semibold text-slate-900">
                          {(d.seasons || []).join(', ')}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[11px] text-slate-500">
                          Water Need
                        </span>
                        <span className="font-semibold text-slate-900">
                          {d.waterRequirement}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[11px] text-slate-500">
                          Ideal Soils
                        </span>
                        <span className="font-semibold text-slate-900">
                          {(d.soilTypes || []).join(', ')}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[11px] text-slate-500">
                          Duration / Temp
                        </span>
                        <span className="font-semibold text-slate-900">
                          {d.durationDays} ({d.idealTempC})
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600">
                      <strong className="text-slate-900">Sowing:</strong>{' '}
                      {d.sowingTips}
                    </p>
                    <p className="text-xs text-slate-600">
                      <strong className="text-slate-900">Harvest:</strong>{' '}
                      {d.harvestTips}
                    </p>
                  </div>
                )}

                {/* Weather Section Details */}
                {item.section === 'weather' && (
                  <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-xs sm:text-sm">
                    <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-[#f8faf8] p-3">
                      <div className="flex items-center gap-2">
                        <Thermometer className="h-4 w-4 text-amber-600 shrink-0" />
                        <div>
                          <span className="block text-[11px] text-slate-500">
                            Temp Range
                          </span>
                          <span className="font-semibold text-slate-900">
                            {d.tempRange}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Droplets className="h-4 w-4 text-emerald-600 shrink-0" />
                        <div>
                          <span className="block text-[11px] text-slate-500">
                            Humidity
                          </span>
                          <span className="font-semibold text-slate-900">
                            {d.humidity}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <CloudSun className="h-4 w-4 text-emerald-600 shrink-0" />
                        <div>
                          <span className="block text-[11px] text-slate-500">
                            Rainfall Outlook
                          </span>
                          <span className="font-semibold text-slate-900">
                            {d.rainfallOutlook}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Wind className="h-4 w-4 text-slate-500 shrink-0" />
                        <div>
                          <span className="block text-[11px] text-slate-500">
                            Wind
                          </span>
                          <span className="font-semibold text-slate-900">
                            {d.wind}
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-3 text-xs text-emerald-900">
                      <strong>Farming Advisory:</strong> {d.advisory}
                    </p>
                  </div>
                )}

                {/* Farming Tips Details */}
                {item.section === 'tips' && (
                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs">
                    {d.bestTiming && (
                      <p className="font-medium text-emerald-800">
                        Best Timing: {d.bestTiming}
                      </p>
                    )}
                    <ul className="space-y-1.5 text-slate-600">
                      {(d.steps || []).map((step) => (
                        <li key={step} className="flex items-start gap-2">
                          <span className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-600 shrink-0" />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Fertilizers & Pesticides Details */}
                {item.section === 'inputs' && (
                  <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-4 text-xs">
                    <p className="text-slate-700">
                      <strong className="text-slate-900">Target Crops:</strong>{' '}
                      {d.targetCrops}
                    </p>
                    <p className="text-slate-700">
                      <strong className="text-slate-900">
                        Usage Guideline:
                      </strong>{' '}
                      {d.usageGuideline}
                    </p>
                    <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-900">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
                      <span>
                        <strong>Precautions:</strong> {d.precautions}
                      </span>
                    </div>
                  </div>
                )}

                {/* Government Schemes Details */}
                {item.section === 'schemes' && (
                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs">
                    <p className="text-slate-700">
                      <strong className="text-slate-900">Key Benefits:</strong>{' '}
                      {d.benefits}
                    </p>
                    <p className="text-slate-700">
                      <strong className="text-slate-900">Eligibility:</strong>{' '}
                      {d.eligibility}
                    </p>
                    <p className="text-slate-700">
                      <strong className="text-slate-900">
                        Required Documents:
                      </strong>{' '}
                      {d.documents}
                    </p>
                    <p className="pt-1 font-semibold text-emerald-800">
                      Official Portal Reference: {d.officialPortal}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default AgriInfoPage;
