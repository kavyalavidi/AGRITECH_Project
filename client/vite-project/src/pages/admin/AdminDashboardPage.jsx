import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Flag,
  Landmark,
  Loader2,
  MessageSquareText,
  Package,
  ShieldCheck,
  ShoppingBag,
  Users,
} from 'lucide-react';
import AdminNav from '../../components/admin/AdminNav';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { getAdminStatsRequest } from '../../services/adminService';
import { USER_ROLES } from '../../utils/roles';

/**
 * Administrator Dashboard displaying real MongoDB platform statistics and management links.
 */
function AdminDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    getAdminStatsRequest()
      .then((data) => {
        if (active) {
          setStats(data.stats);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message ||
              'Unable to load administrator dashboard statistics.'
          );
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const openComplaints =
    (stats?.complaints?.open || 0) + (stats?.complaints?.in_review || 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <AdminNav />

      {/* Welcome Banner */}
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-lime-50 p-6 sm:p-8">
        <StatusBadge variant="green">
          <ShieldCheck className="h-3.5 w-3.5" />
          System Administrator Console
        </StatusBadge>
        <h1 className="mt-3 text-2xl sm:text-3xl font-bold text-slate-900">
          Welcome, {user?.name}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Live platform overview across users, marketplace products, land
          leasing, orders, complaints, expert queries, and agricultural content.
        </p>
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
            <span>Loading live platform statistics...</span>
          </div>
        </div>
      ) : (
        stats && (
          <div className="mt-8 space-y-8">
            {/* Primary Module Metrics */}
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <Link
                to="/admin/users"
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-emerald-300 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500">
                    Registered Users
                  </span>
                  <Users className="h-5 w-5 text-emerald-600" />
                </div>
                <p className="mt-3 text-3xl font-bold text-slate-900">
                  {stats.users.total}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {stats.users.active} active • {stats.users.inactive} inactive
                </p>
              </Link>

              <Link
                to="/admin/products"
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-emerald-300 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500">
                    Marketplace Products
                  </span>
                  <Package className="h-5 w-5 text-emerald-600" />
                </div>
                <p className="mt-3 text-3xl font-bold text-slate-900">
                  {stats.products.total}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {stats.products.active} active • {stats.products.inactive}{' '}
                  inactive ({stats.products.outOfStock} out of stock)
                </p>
              </Link>

              <Link
                to="/admin/lands"
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-emerald-300 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500">
                    Land Listings
                  </span>
                  <Landmark className="h-5 w-5 text-emerald-600" />
                </div>
                <p className="mt-3 text-3xl font-bold text-slate-900">
                  {stats.lands.total}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {stats.lands.available} available • {stats.lands.leased}{' '}
                  leased • {stats.leaseRequests.total} lease requests
                </p>
              </Link>

              <Link
                to="/admin/orders"
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-emerald-300 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500">
                    Marketplace Orders
                  </span>
                  <ShoppingBag className="h-5 w-5 text-emerald-600" />
                </div>
                <p className="mt-3 text-3xl font-bold text-slate-900">
                  {stats.orders.total}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {stats.orders.byStatus.pending} pending •{' '}
                  {stats.orders.byStatus.delivered} delivered
                </p>
              </Link>
            </div>

            {/* User Breakdown by Role */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    User Accounts by Role
                  </h2>
                  <p className="text-xs text-slate-500">
                    Live distribution across all 8 AgriTech user roles
                  </p>
                </div>
                <Link
                  to="/admin/users"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                >
                  Manage Users
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-4">
                {USER_ROLES.map((role) => (
                  <div
                    key={role.key}
                    className="rounded-xl border border-slate-200 bg-[#f8faf8] p-4 flex items-center justify-between"
                  >
                    <span className="text-xs sm:text-sm font-medium text-slate-700">
                      {role.label}
                    </span>
                    <span className="text-lg font-bold text-emerald-700">
                      {stats.users.byRole[role.key] || 0}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Support, Lease Requests, Orders & Agri Info Oversight */}
            <div className="grid gap-6 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Flag className="h-5 w-5 text-emerald-600" />
                    <h2 className="text-base font-bold text-slate-900">
                      Complaints Oversight
                    </h2>
                  </div>
                  <StatusBadge
                    variant={openComplaints > 0 ? 'amber' : 'green'}
                  >
                    {openComplaints} Unresolved
                  </StatusBadge>
                </div>

                <dl className="mt-4 space-y-2 text-xs sm:text-sm">
                  <div className="flex justify-between">
                    <dt className="text-slate-600">Total Complaints</dt>
                    <dd className="font-bold text-slate-900">
                      {stats.complaints.total}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-600">Open / In Review</dt>
                    <dd className="font-semibold text-amber-700">
                      {stats.complaints.open} open •{' '}
                      {stats.complaints.in_review} in review
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-600">Resolved / Dismissed</dt>
                    <dd className="font-semibold text-emerald-700">
                      {stats.complaints.resolved} resolved •{' '}
                      {stats.complaints.dismissed} dismissed
                    </dd>
                  </div>
                </dl>

                <Link
                  to="/admin/complaints"
                  className="mt-auto pt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:underline"
                >
                  Open Complaints Management
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MessageSquareText className="h-5 w-5 text-emerald-600" />
                    <h2 className="text-base font-bold text-slate-900">
                      Expert Queries
                    </h2>
                  </div>
                  <StatusBadge
                    variant={
                      stats.expertQueries.pending > 0 ? 'amber' : 'green'
                    }
                  >
                    {stats.expertQueries.pending} Pending
                  </StatusBadge>
                </div>

                <dl className="mt-4 space-y-2 text-xs sm:text-sm">
                  <div className="flex justify-between">
                    <dt className="text-slate-600">Total Queries</dt>
                    <dd className="font-bold text-slate-900">
                      {stats.expertQueries.total}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-600">Pending Expert Answer</dt>
                    <dd className="font-semibold text-amber-700">
                      {stats.expertQueries.pending}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-600">Answered by Experts</dt>
                    <dd className="font-semibold text-emerald-700">
                      {stats.expertQueries.answered}
                    </dd>
                  </div>
                </dl>

                <Link
                  to="/admin/expert-queries"
                  className="mt-auto pt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:underline"
                >
                  Monitor Expert Queries
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-emerald-600" />
                    <h2 className="text-base font-bold text-slate-900">
                      Agri Info &amp; Lease Activity
                    </h2>
                  </div>
                  <StatusBadge variant="green">
                    {stats.agriInfo.active} Active Guides
                  </StatusBadge>
                </div>

                <dl className="mt-4 space-y-2 text-xs sm:text-sm">
                  <div className="flex justify-between">
                    <dt className="text-slate-600">Agri Info Entries</dt>
                    <dd className="font-bold text-slate-900">
                      {stats.agriInfo.total} ({stats.agriInfo.inactive}{' '}
                      inactive)
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-600">Lease Requests</dt>
                    <dd className="font-semibold text-slate-900">
                      {stats.leaseRequests.total} total (
                      {stats.leaseRequests.pending} pending)
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-600">Order Progress</dt>
                    <dd className="font-semibold text-slate-900">
                      {stats.orders.byStatus.confirmed +
                        stats.orders.byStatus.packed +
                        stats.orders.byStatus.shipped}{' '}
                      in progress • {stats.orders.byStatus.cancelled} cancelled
                    </dd>
                  </div>
                </dl>

                <Link
                  to="/admin/agri-info"
                  className="mt-auto pt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:underline"
                >
                  Manage Agricultural Content
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
}

export default AdminDashboardPage;
