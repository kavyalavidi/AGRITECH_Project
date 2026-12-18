import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ClipboardList,
  Landmark,
  Loader2,
  MapPin,
  User,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import { getMyLeaseRequests } from '../../services/leaseRequestService';
import { getLeaseRequestStatusMeta } from '../../utils/landConstants';

/**
 * Farmer-only page displaying submitted land lease requests and landowner decisions.
 */
function FarmerLeaseRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    getMyLeaseRequests()
      .then((data) => {
        if (active) {
          setRequests(data.leaseRequests || []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message ||
              'Unable to load your lease requests.'
          );
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/farmer/dashboard"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Farmer Dashboard
      </Link>

      <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            My Land Lease Requests
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track the status of lease applications you submitted to landowners.
          </p>
        </div>

        <Link
          to="/land-leasing"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 transition-colors"
        >
          <Landmark className="h-4 w-4" />
          Browse Available Lands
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
            <span>Loading your lease requests...</span>
          </div>
        </div>
      ) : requests.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-emerald-100 bg-white p-10 text-center shadow-xs">
          <ClipboardList className="mx-auto h-10 w-10 text-emerald-600" />
          <h2 className="mt-4 text-xl font-semibold text-slate-900">
            No Lease Requests Yet
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Explore available farmland plots and submit a lease request with
            your planned crops and duration.
          </p>
          <Link
            to="/land-leasing"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
          >
            Explore Land Leasing
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {requests.map((req) => {
            const badge = getLeaseRequestStatusMeta(req.status);

            return (
              <div
                key={req._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge variant={badge.variant}>
                        {badge.label}
                      </StatusBadge>
                      <span className="text-xs text-slate-500">
                        Submitted{' '}
                        {new Date(req.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <Link
                      to={`/land-leasing/${req.land?._id}`}
                      className="mt-2 block text-lg font-bold text-slate-900 hover:text-emerald-700"
                    >
                      {req.land?.title || 'Land Listing'}
                    </Link>

                    <div className="mt-1 flex flex-wrap gap-4 text-xs text-slate-500">
                      {req.land?.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                          {req.land.location.village},{' '}
                          {req.land.location.district},{' '}
                          {req.land.location.state}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <User className="h-3.5 w-3.5 text-emerald-600" />
                        Owner: {req.landowner?.name || 'Landowner'}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#f8faf8] px-3.5 py-2 text-xs sm:text-sm">
                    <span className="block text-[11px] text-slate-500">
                      Your Proposal
                    </span>
                    <span className="font-semibold text-slate-900">
                      {req.proposedDuration}
                      {req.proposedLeasePrice
                        ? ` • ₹${req.proposedLeasePrice} ${req.land?.pricePeriod || ''}`
                        : ''}
                    </span>
                  </div>
                </div>

                <div className="mt-3 rounded-xl bg-[#f8faf8] p-3 text-xs text-slate-700 space-y-1">
                  <p>
                    <strong>Planned Crops:</strong> {req.plannedCrops}
                  </p>
                  <p>
                    <strong>Message:</strong> {req.message}
                  </p>
                  {req.landownerResponse && (
                    <p className="pt-1 text-emerald-900">
                      <strong>Landowner Response:</strong>{' '}
                      {req.landownerResponse}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default FarmerLeaseRequestsPage;
