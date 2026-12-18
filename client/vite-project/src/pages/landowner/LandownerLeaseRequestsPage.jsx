import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Sprout,
  User,
  XCircle,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import {
  getLandownerLeaseRequests,
  updateLeaseRequestStatus,
} from '../../services/leaseRequestService';
import { getLeaseRequestStatusMeta } from '../../utils/landConstants';

const FILTER_TABS = [
  { key: 'all', label: 'All Requests' },
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
];

/**
 * Landowner Lease Request management page to inspect farmer applications and approve or reject them.
 */
function LandownerLeaseRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notesById, setNotesById] = useState({});
  const [updatingId, setUpdatingId] = useState(null);

  const loadRequests = async (filterKey = statusFilter) => {
    setLoading(true);
    setError('');
    try {
      const data = await getLandownerLeaseRequests(filterKey);
      setRequests(data.leaseRequests || []);
      if (data.stats) setStats(data.stats);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load lease requests.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    getLandownerLeaseRequests(statusFilter)
      .then((data) => {
        if (active) {
          setRequests(data.leaseRequests || []);
          if (data.stats) setStats(data.stats);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message || 'Unable to load lease requests.'
          );
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [statusFilter]);

  const handleDecision = async (requestId, decision) => {
    setUpdatingId(requestId);
    setError('');
    try {
      await updateLeaseRequestStatus(requestId, {
        status: decision,
        landownerResponse: notesById[requestId] || '',
      });
      await loadRequests(statusFilter);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Failed to mark request as ${decision}.`
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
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
            Lease Requests Management
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review farmer lease applications and approve or reject them.
            Approving a request marks the land listing as Leased.
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => {
          const active = statusFilter === tab.key;
          const count =
            tab.key === 'all' ? stats.total : stats[tab.key] ?? 0;

          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] ${
                  active
                    ? 'bg-emerald-700 text-white'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Loading lease requests...</span>
          </div>
        </div>
      ) : requests.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-emerald-100 bg-white p-10 text-center shadow-xs">
          <ClipboardList className="mx-auto h-10 w-10 text-emerald-600" />
          <h2 className="mt-4 text-xl font-semibold text-slate-900">
            No Lease Requests Found
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            {statusFilter === 'all'
              ? 'Farmers have not submitted lease requests for your lands yet.'
              : `There are currently no ${statusFilter} lease requests.`}
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {requests.map((req) => {
            const badge = getLeaseRequestStatusMeta(req.status);
            const isBusy = updatingId === req._id;

            return (
              <div
                key={req._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 border-b border-slate-100 pb-4">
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
                    {req.land?.location && (
                      <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                        <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                        <span>
                          {req.land.location.village},{' '}
                          {req.land.location.district},{' '}
                          {req.land.location.state} ({req.land.totalArea}{' '}
                          {req.land.areaUnit})
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl bg-[#f8faf8] px-4 py-2.5 text-xs sm:text-sm">
                    <span className="block text-[11px] text-slate-500">
                      Proposed Duration &amp; Offer
                    </span>
                    <span className="font-bold text-slate-900">
                      {req.proposedDuration}
                      {req.proposedLeasePrice
                        ? ` • ₹${req.proposedLeasePrice} ${req.land?.pricePeriod || ''}`
                        : ''}
                    </span>
                  </div>
                </div>

                {/* Farmer & Proposal Details */}
                <div className="mt-4 grid gap-4 md:grid-cols-2 text-sm">
                  <div className="rounded-xl border border-slate-200 bg-[#f8faf8] p-4 space-y-1.5 text-xs sm:text-sm">
                    <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                      <User className="h-4 w-4 text-emerald-600" />
                      Applicant Farmer
                    </div>
                    <p className="font-medium text-slate-800">
                      {req.farmer?.name}
                    </p>
                    {req.farmer?.email && (
                      <p className="flex items-center gap-1.5 text-xs text-slate-600">
                        <Mail className="h-3.5 w-3.5 text-emerald-600" />
                        {req.farmer.email}
                      </p>
                    )}
                    {(req.farmerPhone || req.farmer?.phone) && (
                      <p className="flex items-center gap-1.5 text-xs text-slate-600">
                        <Phone className="h-3.5 w-3.5 text-emerald-600" />
                        {req.farmerPhone || req.farmer?.phone}
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-[#f8faf8] p-4 space-y-1.5 text-xs sm:text-sm">
                    <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                      <Sprout className="h-4 w-4 text-emerald-600" />
                      Planned Crops &amp; Message
                    </div>
                    <p className="text-xs font-medium text-emerald-800">
                      Planned Crops: {req.plannedCrops}
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {req.message}
                    </p>
                  </div>
                </div>

                {/* Decision Area */}
                {req.status === 'pending' ? (
                  <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-3 sm:items-center">
                    <input
                      type="text"
                      value={notesById[req._id] || ''}
                      onChange={(e) =>
                        setNotesById((prev) => ({
                          ...prev,
                          [req._id]: e.target.value,
                        }))
                      }
                      placeholder="Optional response note for farmer..."
                      aria-label="Response note for farmer"
                      className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-xs sm:text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDecision(req._id, 'approved')}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors"
                      >
                        {isBusy ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4" />
                        )}
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDecision(req._id, 'rejected')}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs sm:text-sm font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60 transition-colors"
                      >
                        <XCircle className="h-4 w-4" />
                        Reject
                      </button>
                    </div>
                  </div>
                ) : (
                  req.landownerResponse && (
                    <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
                      <strong>Your response note:</strong>{' '}
                      {req.landownerResponse}
                    </div>
                  )
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default LandownerLeaseRequestsPage;
