import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Clock,
  Landmark,
  Loader2,
  PlusCircle,
  Sprout,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { getMyLandsRequest } from '../../services/landService';
import { getLandownerLeaseRequests } from '../../services/leaseRequestService';

/**
 * Landowner-only dashboard displaying land listing stats, lease request summary, and quick actions.
 */
function LandownerDashboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [landStats, setLandStats] = useState({
    total: 0,
    available: 0,
    leased: 0,
    unavailable: 0,
  });
  const [requestStats, setRequestStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const [landsRes, reqRes] = await Promise.allSettled([
          getMyLandsRequest(),
          getLandownerLeaseRequests('all'),
        ]);

        if (!active) return;

        if (landsRes.status === 'fulfilled') {
          setLandStats(
            landsRes.value.stats || {
              total: landsRes.value.lands?.length || 0,
              available: 0,
              leased: 0,
              unavailable: 0,
            }
          );
        } else {
          setError(
            landsRes.reason?.response?.data?.message ||
              'Failed to load your land listing statistics.'
          );
        }

        if (reqRes.status === 'fulfilled') {
          setRequestStats(
            reqRes.value.stats || {
              total: reqRes.value.leaseRequests?.length || 0,
              pending: 0,
              approved: 0,
              rejected: 0,
            }
          );
        } else {
          setError((prev) =>
            prev ||
            reqRes.reason?.response?.data?.message ||
            'Failed to load lease request statistics.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Loading your Landowner Dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Welcome Banner */}
      <div className="flex flex-col gap-4 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-lime-50 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <StatusBadge variant="green">
            <Landmark className="h-3.5 w-3.5" />
            Landowner Workspace
          </StatusBadge>
          <h1 className="mt-3 text-2xl sm:text-3xl font-bold text-slate-900">
            Welcome, {user?.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Publish agricultural land listings, update availability, and review
            farmer lease requests.
          </p>
        </div>

        <Link
          to="/landowner/lands/add"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 transition-colors"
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

      {/* Summary Metrics */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Total Land Listings
            </span>
            <Landmark className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {landStats.total}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Plots listed under your account
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Available for Lease
            </span>
            <Sprout className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-3 text-3xl font-bold text-emerald-700">
            {landStats.available}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {landStats.leased} leased, {landStats.unavailable} unavailable
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Pending Requests
            </span>
            <Clock className="h-5 w-5 text-amber-600" />
          </div>
          <p className="mt-3 text-3xl font-bold text-amber-700">
            {requestStats.pending}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Awaiting your approval or rejection
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Approved Leases
            </span>
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {requestStats.approved}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {requestStats.rejected} rejected request
            {requestStats.rejected === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      {/* Quick Action Cards */}
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Landmark className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                My Land Listings
              </h2>
              <p className="text-xs text-slate-500">
                Add new farmland plots, upload photos, and edit lease pricing
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/landowner/lands"
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
            >
              Manage My Lands
            </Link>
            <Link
              to="/landowner/lands/add"
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              Add Land Listing
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <ClipboardList className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Farmer Lease Requests
              </h2>
              <p className="text-xs text-slate-500">
                Review farmer crop plans, offers, and approve or reject requests
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/landowner/lease-requests"
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              Review Lease Requests ({requestStats.pending} Pending)
            </Link>
            <Link
              to="/land-leasing"
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
            >
              View Public Listings
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LandownerDashboardPage;
