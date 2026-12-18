import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Droplets,
  Eye,
  Landmark,
  Loader2,
  MapPin,
  Pencil,
  PlusCircle,
  Trash2,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import { resolveAssetUrl } from '../../services/api';
import { deleteLandRequest, getMyLandsRequest } from '../../services/landService';
import { getLandStatusMeta } from '../../utils/landConstants';

/**
 * Displays the authenticated landowner's own agricultural land listings with edit & confirmed delete.
 */
function MyLandsPage() {
  const [lands, setLands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const loadLands = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getMyLandsRequest();
      setLands(data.lands || []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load your land listings.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    getMyLandsRequest()
      .then((data) => {
        if (active) {
          setLands(data.lands || []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message ||
              'Unable to load your land listings.'
          );
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleConfirmDelete = async (id) => {
    setDeletingId(id);
    setError('');
    try {
      await deleteLandRequest(id);
      setConfirmDeleteId(null);
      await loadLands();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete land listing.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/landowner/dashboard"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Landowner Dashboard
      </Link>

      <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            My Land Listings
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            View, update, or remove agricultural plots listed for leasing.
          </p>
        </div>

        <Link
          to="/landowner/lands/add"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 transition-colors"
        >
          <PlusCircle className="h-4 w-4" />
          Add Land Listing
        </Link>
      </div>

      {error && (
        <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Loading your land listings...</span>
          </div>
        </div>
      ) : lands.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-emerald-100 bg-white p-10 text-center shadow-xs">
          <Landmark className="mx-auto h-10 w-10 text-emerald-600" />
          <h2 className="mt-4 text-xl font-semibold text-slate-900">
            No Land Listings Yet
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Publish your first agricultural plot with soil, water, lease price,
            and photographs so farmers can submit lease requests.
          </p>
          <Link
            to="/landowner/lands/add"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
          >
            <PlusCircle className="h-4 w-4" />
            Add First Land Listing
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {lands.map((land) => {
            const imageUrl = land.images?.[0]
              ? resolveAssetUrl(land.images[0])
              : '';
            const statusMeta = getLandStatusMeta(land.availabilityStatus);
            const isConfirming = confirmDeleteId === land._id;
            const isDeleting = deletingId === land._id;

            return (
              <div
                key={land._id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                <div className="relative h-[240px] w-full shrink-0 bg-emerald-50 flex items-center justify-center overflow-hidden">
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
                  {land.images?.length > 1 && (
                    <span className="absolute bottom-2 right-2 rounded-full bg-slate-900/75 px-2.5 py-0.5 text-[11px] font-medium text-white">
                      {land.images.length} photos
                    </span>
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

                  <p className="mt-1.5 line-clamp-2 text-xs sm:text-sm text-slate-600">
                    {land.description}
                  </p>

                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-[#f8faf8] p-2.5 text-xs sm:text-sm">
                    <div>
                      <span className="block text-[11px] text-slate-500">
                        Lease Price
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
                        Area &amp; Duration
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
                  </div>

                  <div className="mt-auto pt-3 border-t border-slate-100">
                    {isConfirming ? (
                      <div className="space-y-2">
                        <p className="text-xs font-medium text-rose-700">
                          Delete &ldquo;{land.title}&rdquo; permanently?
                        </p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => handleConfirmDelete(land._id)}
                            className="flex-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                          >
                            {isDeleting ? 'Deleting...' : 'Confirm Delete'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <Link
                          to={`/land-leasing/${land._id}`}
                          className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                          title="View public listing"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Link>
                        <Link
                          to={`/landowner/lands/edit/${land._id}`}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(land._id)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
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

export default MyLandsPage;
