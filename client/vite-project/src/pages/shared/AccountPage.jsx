import { ArrowRight, LogOut, Mail, Phone, ShieldCheck, User } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { getRoleLabel } from '../../utils/roles';

/**
 * Protected account summary page confirming JWT authentication and role identity.
 */
function AccountPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-emerald-100 bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-6">
          <div className="flex items-center gap-3.5">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <User className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                {user?.name}
              </h1>
              <div className="mt-1 flex items-center gap-2">
                <StatusBadge variant="green">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {getRoleLabel(user?.role)}
                </StatusBadge>
                <span className="text-xs text-slate-500">
                  Authenticated Session
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-[#f8faf8] p-4">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
              <Mail className="h-4 w-4 text-emerald-600" />
              Email Address
            </div>
            <p className="mt-1.5 text-sm font-semibold text-slate-900">
              {user?.email}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#f8faf8] p-4">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
              <Phone className="h-4 w-4 text-emerald-600" />
              Phone Number
            </div>
            <p className="mt-1.5 text-sm font-semibold text-slate-900">
              {user?.phone}
            </p>
          </div>
        </div>

        {user?.role === 'farmer' ? (
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-900">
            <span>
              Manage your farm profile, add crops, and update product listings
              in your Farmer Dashboard.
            </span>
            <Link
              to="/farmer/dashboard"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              Farmer Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : user?.role === 'customer' ? (
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-900">
            <span>
              Browse fresh produce directly from farmers in the Marketplace and
              manage items in your Cart.
            </span>
            <div className="flex flex-wrap shrink-0 gap-2">
              <Link
                to="/customer/dashboard"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                Customer Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/marketplace"
                className="inline-flex items-center justify-center rounded-xl border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
              >
                Marketplace
              </Link>
              <Link
                to="/cart"
                className="inline-flex items-center justify-center rounded-xl border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
              >
                My Cart
              </Link>
              <Link
                to="/orders"
                className="inline-flex items-center justify-center rounded-xl border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
              >
                My Orders
              </Link>
            </div>
          </div>
        ) : user?.role === 'agri_shop' ? (
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-900">
            <span>
              Browse farmer produce in the Marketplace, manage your Cart, and
              track orders from your Agricultural Shop Dashboard.
            </span>
            <div className="flex flex-wrap shrink-0 gap-2">
              <Link
                to="/shop/dashboard"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                Shop Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/marketplace"
                className="inline-flex items-center justify-center rounded-xl border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
              >
                Marketplace
              </Link>
              <Link
                to="/cart"
                className="inline-flex items-center justify-center rounded-xl border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
              >
                My Cart
              </Link>
              <Link
                to="/orders"
                className="inline-flex items-center justify-center rounded-xl border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
              >
                My Orders
              </Link>
              <Link
                to="/complaints"
                className="inline-flex items-center justify-center rounded-xl border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
              >
                Complaints
              </Link>
            </div>
          </div>
        ) : user?.role === 'juice_business' ? (
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-900">
            <span>
              Source fresh fruits and agricultural produce in the Marketplace,
              manage your Cart, and track orders from your Juice Business
              Dashboard.
            </span>
            <div className="flex flex-wrap shrink-0 gap-2">
              <Link
                to="/juice/dashboard"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                Juice Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/marketplace?category=Fruits"
                className="inline-flex items-center justify-center rounded-xl border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
              >
                Browse Fruits
              </Link>
              <Link
                to="/marketplace"
                className="inline-flex items-center justify-center rounded-xl border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
              >
                All Produce
              </Link>
              <Link
                to="/cart"
                className="inline-flex items-center justify-center rounded-xl border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
              >
                My Cart
              </Link>
              <Link
                to="/orders"
                className="inline-flex items-center justify-center rounded-xl border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
              >
                My Orders
              </Link>
              <Link
                to="/complaints"
                className="inline-flex items-center justify-center rounded-xl border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
              >
                Complaints
              </Link>
            </div>
          </div>
        ) : user?.role === 'goshala' ? (
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-900">
            <span>
              Procure green fodder, maize, grains, and cattle-feed produce in
              the Marketplace, manage your Cart, and track orders from your
              Goshala Dashboard.
            </span>
            <div className="flex flex-wrap shrink-0 gap-2">
              <Link
                to="/goshala/dashboard"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                Goshala Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/marketplace?category=Grains"
                className="inline-flex items-center justify-center rounded-xl border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
              >
                Grains &amp; Feed
              </Link>
              <Link
                to="/marketplace"
                className="inline-flex items-center justify-center rounded-xl border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
              >
                All Produce
              </Link>
              <Link
                to="/cart"
                className="inline-flex items-center justify-center rounded-xl border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
              >
                My Cart
              </Link>
              <Link
                to="/orders"
                className="inline-flex items-center justify-center rounded-xl border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
              >
                My Orders
              </Link>
              <Link
                to="/complaints"
                className="inline-flex items-center justify-center rounded-xl border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
              >
                Complaints
              </Link>
            </div>
          </div>
        ) : user?.role === 'landowner' ? (
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-900">
            <span>
              Manage your agricultural land listings and review farmer lease
              requests in your Landowner Dashboard.
            </span>
            <div className="flex shrink-0 gap-2">
              <Link
                to="/landowner/dashboard"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                Landowner Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/complaints"
                className="inline-flex items-center justify-center rounded-xl border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
              >
                Complaints
              </Link>
            </div>
          </div>
        ) : user?.role === 'expert' ? (
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-900">
            <span>
              Review farmer agricultural questions and post guidance from your
              Expert Dashboard.
            </span>
            <div className="flex shrink-0 gap-2">
              <Link
                to="/expert/dashboard"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                Expert Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/complaints"
                className="inline-flex items-center justify-center rounded-xl border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
              >
                Complaints
              </Link>
            </div>
          </div>
        ) : user?.role === 'admin' ? (
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-900">
            <span>
              Oversee users, products, land listings, orders, complaints,
              queries, and agricultural content in your Admin Dashboard.
            </span>
            <Link
              to="/admin/dashboard"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              Admin Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-900">
            <span>
              Submit and track platform complaints anytime from the Complaints
              portal.
            </span>
            <Link
              to="/complaints"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              My Complaints
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default AccountPage;
