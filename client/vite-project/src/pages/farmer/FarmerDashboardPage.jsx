import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Flag,
  Landmark,
  Loader2,
  MessageSquareText,
  Package,
  PlusCircle,
  Sprout,
  UserCheck,
  UserPen,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { getFarmerProfileRequest } from '../../services/farmerService';
import { getMyProductsRequest } from '../../services/productService';

/**
 * Farmer-only dashboard showing profile completion status, product stats, and quick actions.
 */
function FarmerDashboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0 });

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const [profileResult, productsResult] = await Promise.allSettled([
          getFarmerProfileRequest(),
          getMyProductsRequest(),
        ]);

        if (!active) return;

        if (profileResult.status === 'fulfilled') {
          setProfile(profileResult.value.profile);
        } else if (profileResult.reason?.response?.status !== 404) {
          setError(
            profileResult.reason?.response?.data?.message ||
              'Failed to load farm profile status.'
          );
        }

        if (productsResult.status === 'fulfilled') {
          setStats(
            productsResult.value.stats || {
              total: productsResult.value.products?.length || 0,
              active: 0,
              inactive: 0,
            }
          );
        } else {
          setError((prev) =>
            prev ||
            productsResult.reason?.response?.data?.message ||
            'Failed to load product statistics.'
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
          <span>Loading your Farmer Dashboard...</span>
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
            <Sprout className="h-3.5 w-3.5" />
            Farmer Workspace
          </StatusBadge>
          <h1 className="mt-3 text-2xl sm:text-3xl font-bold text-slate-900">
            Welcome, {user?.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage your farm details and agricultural products from one place.
          </p>
        </div>

        <Link
          to="/farmer/products/add"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 transition-colors"
        >
          <PlusCircle className="h-4 w-4" />
          Add New Product
        </Link>
      </div>

      {error && (
        <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Summary Metrics */}
      <div className="mt-8 grid gap-5 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Farm Profile Status
            </span>
            <UserCheck className="h-5 w-5 text-emerald-600" />
          </div>
          <div className="mt-3">
            {profile ? (
              <>
                <StatusBadge variant="green">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Completed
                </StatusBadge>
                <p className="mt-2 text-sm font-semibold text-slate-900">
                  {profile.farmName}
                </p>
                <p className="text-xs text-slate-500">
                  {profile.district}, {profile.state}
                </p>
              </>
            ) : (
              <>
                <StatusBadge variant="amber">Not Created Yet</StatusBadge>
                <p className="mt-2 text-xs text-slate-600">
                  Add your farm area, soil, irrigation, and main crops.
                </p>
              </>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Total Products Listed
            </span>
            <Package className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {stats.total}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            All agricultural products created under your account
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Active Products
            </span>
            <Sprout className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-3 text-3xl font-bold text-emerald-700">
            {stats.active}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {stats.inactive} inactive listing{stats.inactive === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      {/* Quick Navigation Cards */}
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <UserPen className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                My Farm Profile
              </h2>
              <p className="text-xs text-slate-500">
                Personal, location, soil, irrigation, and primary crop details
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/farmer/profile"
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
            >
              View My Profile
            </Link>
            <Link
              to="/farmer/profile/edit"
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              {profile ? 'Edit Profile' : 'Create Profile'}
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Package className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                My Agricultural Products
              </h2>
              <p className="text-xs text-slate-500">
                Add crops, upload product photos, update prices and stock
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/farmer/products"
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
            >
              Manage My Products
            </Link>
            <Link
              to="/farmer/products/add"
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              Add Product
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs md:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <Landmark className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Agricultural Land Leasing
                </h2>
                <p className="text-xs text-slate-500">
                  Browse available farmland plots and track your submitted lease
                  requests
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/farmer/lease-requests"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
              >
                <ClipboardList className="h-4 w-4" />
                My Lease Requests
              </Link>
              <Link
                to="/land-leasing"
                className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                Browse Farmland
              </Link>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs md:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <MessageSquareText className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Expert Support &amp; Complaints
                </h2>
                <p className="text-xs text-slate-500">
                  Ask Agricultural Experts crop questions or submit and track
                  complaints
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/farmer/queries"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                <MessageSquareText className="h-4 w-4" />
                Ask an Expert
              </Link>
              <Link
                to="/complaints"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
              >
                <Flag className="h-4 w-4" />
                My Complaints
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FarmerDashboardPage;
