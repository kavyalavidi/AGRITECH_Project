import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Droplets,
  Eye,
  Landmark,
  Loader2,
  MapPin,
  Search,
  User,
  X,
} from 'lucide-react';
import AdminNav from '../../components/admin/AdminNav';
import StatusBadge from '../../components/common/StatusBadge';
import {
  getAdminLandsRequest,
  updateAdminLandStatusRequest,
} from '../../services/adminService';
import { resolveAssetUrl } from '../../services/api';
import { SOIL_TYPES } from '../../utils/farmerConstants';
import { getLandStatusMeta } from '../../utils/landConstants';

/**
 * Administrator Land Listing Management page preserving lease history and uploaded photographs.
 */
function AdminLandsPage() {
  const [lands, setLands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [soilFilter, setSoilFilter] = useState('all');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadLands = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAdminLandsRequest({
        search: debouncedSearch,
        status: statusFilter,
        soilType: soilFilter,
      });
      setLands(data.lands || []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load land listings.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    getAdminLandsRequest({
      search: debouncedSearch,
      status: statusFilter,
      soilType: soilFilter,
    })
      .then((data) => {
        if (active) {
          setLands(data.lands || []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message || 'Unable to load land listings.'
          );
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [debouncedSearch, statusFilter, soilFilter]);

  const handleStatusChange = async (land, nextStatus) => {
    setBusyId(land._id);
    setError('');
    setActionMsg('');
    try {
      const res = await updateAdminLandStatusRequest(land._id, nextStatus);
      setActionMsg(res.message || 'Land listing status updated.');
      await loadLands();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to update land listing status.'
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <AdminNav />

      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          Land Listing Management
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Monitor agricultural land listings, search by location or landowner,
          and deactivate inappropriate listings without affecting lease request
          history.
        </p>
      </div>

      {/* Filters */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-6">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by land title, village, district, state, or landowner..."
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

        <div className="md:col-span-3">
          <select
            aria-label="Filter by availability"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="available">Available</option>
            <option value="leased">Leased</option>
            <option value="unavailable">Unavailable</option>
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            aria-label="Filter by soil type"
            value={soilFilter}
            onChange={(e) => setSoilFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">All Soil Types</option>
            {SOIL_TYPES.map((soil) => (
              <option key={soil} value={soil}>
                {soil} Soil
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {actionMsg && (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{actionMsg}</span>
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[38vh] items-center justify-center">
          <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Loading land listings...</span>
          </div>
        </div>
      ) : lands.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-emerald-100 bg-white p-10 text-center shadow-xs">
          <Landmark className="mx-auto h-10 w-10 text-emerald-600" />
          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            No Matching Land Listings
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            No agricultural land listings matched your filters.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {lands.map((land) => {
            const imageUrl = land.images?.[0]
              ? resolveAssetUrl(land.images[0])
              : '';
            const statusMeta = getLandStatusMeta(land.availabilityStatus);
            const isBusy = busyId === land._id;

            return (
              <div
                key={land._id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                <div className="h-[200px] w-full shrink-0 bg-emerald-50 flex items-center justify-center overflow-hidden">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={land.title}
                      className="h-full w-full object-cover object-center"
                    />
                  ) : (
                    <Landmark className="h-10 w-10 text-emerald-600/70" />
                  )}
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                      {land.soilType} Soil
                    </span>
                    <StatusBadge variant={statusMeta.variant}>
                      {statusMeta.label}
                    </StatusBadge>
                  </div>

                  <h2 className="mt-2.5 text-base font-bold text-slate-900">
                    {land.title}
                  </h2>

                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-[#f8faf8] p-2.5 text-xs">
                    <div>
                      <span className="block text-[11px] text-slate-500">
                        Lease Price
                      </span>
                      <span className="font-bold text-slate-900">
                        ₹{land.expectedLeasePrice} {land.pricePeriod}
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
                    <div className="flex items-center gap-1.5">
                      <Droplets className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span>Water: {land.waterAvailability}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">
                        {land.landowner?.name || 'Landowner'} (
                        {land.landowner?.email || '—'})
                      </span>
                    </div>
                  </div>

                  <div className="mt-auto pt-3 border-t border-slate-100 flex gap-2">
                    <Link
                      to={`/land-leasing/${land._id}`}
                      className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      title="View listing details"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </Link>
                    {land.availabilityStatus !== 'unavailable' ? (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStatusChange(land, 'unavailable')}
                        className="flex-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60 transition-colors"
                      >
                        Deactivate Listing
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStatusChange(land, 'available')}
                        className="flex-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-60 transition-colors"
                      >
                        Reactivate Listing
                      </button>
                    )}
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

export default AdminLandsPage;
