import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ClipboardList,
  Droplets,
  Landmark,
  Loader2,
  MapPin,
  Search,
  Sprout,
  User,
  X,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { resolveAssetUrl } from '../../services/api';
import { getPublicLandsRequest } from '../../services/landService';
import { SOIL_TYPES } from '../../utils/farmerConstants';
import {
  getLandStatusMeta,
  WATER_AVAILABILITY_OPTIONS,
} from '../../utils/landConstants';

/**
 * Public Agricultural Land Leasing marketplace with search, soil, water, and availability filters.
 */
function LandLeasingPage() {
  const { isAuthenticated, user } = useAuth();

  const [lands, setLands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [soilFilter, setSoilFilter] = useState('All');
  const [waterFilter, setWaterFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('available');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;

    async function loadLands() {
      setLoading(true);
      setError('');
      try {
        const data = await getPublicLandsRequest({
          search: debouncedSearch,
          soilType: soilFilter,
          waterAvailability: waterFilter,
          status: statusFilter,
        });
        if (active) {
          setLands(data.lands || []);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              'Unable to load agricultural land listings right now.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadLands();

    return () => {
      active = false;
    };
  }, [debouncedSearch, soilFilter, waterFilter, statusFilter]);

  const handleReset = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setSoilFilter('All');
    setWaterFilter('All');
    setStatusFilter('available');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="flex flex-col gap-4 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-lime-50 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <StatusBadge variant="green">
            <Landmark className="h-3.5 w-3.5" />
            Digital Farmland Leasing
          </StatusBadge>
          <h1 className="mt-3 text-2xl sm:text-3xl font-bold text-slate-900">
            Agricultural Land Leasing
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Explore verified farmland listings with soil, water, facilities, and
            lease terms—and submit lease requests directly as a Farmer.
          </p>
        </div>

        {isAuthenticated && user?.role === 'landowner' ? (
          <div className="flex flex-wrap gap-2">
            <Link
              to="/landowner/lands/add"
              className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 transition-colors"
            >
              List Your Land
            </Link>
            <Link
              to="/landowner/dashboard"
              className="inline-flex items-center justify-center rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
            >
              Landowner Dashboard
            </Link>
          </div>
        ) : isAuthenticated && user?.role === 'farmer' ? (
          <Link
            to="/farmer/lease-requests"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 transition-colors"
          >
            <ClipboardList className="h-4 w-4" />
            My Lease Requests
          </Link>
        ) : null}
      </div>

      {/* Search & Filter Controls */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by title, village, district, state, or facilities..."
              aria-label="Search land listings"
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

          <div className="md:col-span-2">
            <select
              aria-label="Filter by soil type"
              value={soilFilter}
              onChange={(e) => setSoilFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
            >
              <option value="All">All Soils</option>
              {SOIL_TYPES.map((soil) => (
                <option key={soil} value={soil}>
                  {soil} Soil
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by water availability"
              value={waterFilter}
              onChange={(e) => setWaterFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
            >
              <option value="All">All Water Levels</option>
              {WATER_AVAILABILITY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex gap-2">
            <select
              aria-label="Filter by availability status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
            >
              <option value="available">Available Only</option>
              <option value="all">All Statuses</option>
              <option value="leased">Leased</option>
            </select>

            {(searchInput ||
              soilFilter !== 'All' ||
              waterFilter !== 'All' ||
              statusFilter !== 'available') && (
              <button
                type="button"
                onClick={handleReset}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {!loading && !error && (
        <p className="mt-5 text-xs text-slate-500">
          Showing <strong className="text-slate-800">{lands.length}</strong>{' '}
          land listing{lands.length === 1 ? '' : 's'}
        </p>
      )}

      {loading ? (
        <div className="flex min-h-[38vh] items-center justify-center">
          <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Loading agricultural land listings...</span>
          </div>
        </div>
      ) : lands.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-emerald-100 bg-white p-10 text-center shadow-xs">
          <Landmark className="mx-auto h-10 w-10 text-emerald-600" />
          <h2 className="mt-4 text-xl font-semibold text-slate-900">
            No Matching Land Listings
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Try resetting your filters or check back as landowners publish new
            plots.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-5 inline-flex items-center rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
          >
            Show Available Lands
          </button>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {lands.map((land) => {
            const imageUrl = land.images?.[0]
              ? resolveAssetUrl(land.images[0])
              : '';
            const statusMeta = getLandStatusMeta(land.availabilityStatus);

            return (
              <div
                key={land._id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:border-emerald-200 hover:shadow-md"
              >
                <Link
                  to={`/land-leasing/${land._id}`}
                  className="h-[240px] w-full shrink-0 bg-emerald-50 flex items-center justify-center overflow-hidden"
                >
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={land.title}
                      className="h-full w-full object-cover object-center"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1 text-emerald-600/70">
                      <Landmark className="h-10 w-10" />
                      <span className="text-xs font-medium">No Photo</span>
                    </div>
                  )}
                </Link>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                      {land.soilType} Soil
                    </span>
                    <StatusBadge variant={statusMeta.variant}>
                      {statusMeta.label}
                    </StatusBadge>
                  </div>

                  <Link
                    to={`/land-leasing/${land._id}`}
                    className="mt-2.5 text-base font-bold text-slate-900 hover:text-emerald-700 transition-colors"
                  >
                    {land.title}
                  </Link>

                  <p className="mt-1.5 line-clamp-2 text-xs sm:text-sm text-slate-600">
                    {land.description}
                  </p>

                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-[#f8faf8] p-2.5 text-xs sm:text-sm">
                    <div>
                      <span className="block text-[11px] text-slate-500">
                        Expected Lease
                      </span>
                      <span className="font-bold text-slate-900">
                        ₹{land.expectedLeasePrice}{' '}
                        <span className="text-[11px] font-normal text-slate-600">
                          {land.pricePeriod}
                        </span>
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-slate-500">
                        Area &amp; Term
                      </span>
                      <span className="font-semibold text-slate-900">
                        {land.totalArea} {land.areaUnit} • {land.leaseDuration}
                      </span>
                    </div>
                  </div>

                  <div className="mt-2.5 mb-3 space-y-1 text-xs text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">
                        {land.location?.village}, {land.location?.district},{' '}
                        {land.location?.state}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5">
                        <Droplets className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        {land.waterAvailability}
                      </span>
                      <span className="inline-flex items-center gap-1 truncate">
                        <User className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        {land.landowner?.name || 'Landowner'}
                      </span>
                    </div>
                  </div>

                  {land.facilities?.length > 0 && (
                    <div className="mb-3 flex flex-wrap gap-1">
                      {land.facilities.slice(0, 3).map((fac) => (
                        <span
                          key={fac}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700"
                        >
                          {fac}
                        </span>
                      ))}
                      {land.facilities.length > 3 && (
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-500">
                          +{land.facilities.length - 3} more
                        </span>
                      )}
                    </div>
                  )}

                  <div className="mt-auto pt-3 border-t border-slate-100">
                    <Link
                      to={`/land-leasing/${land._id}`}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
                    >
                      <Sprout className="h-3.5 w-3.5" />
                      View Land &amp; Request Lease
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default LandLeasingPage;
