import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Flag,
  MessageSquareText,
  ShoppingBag,
  ShoppingBasket,
  ShoppingCart,
  User,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { getMyOrdersRequest } from '../../services/orderService';

/**
 * Customer dashboard providing direct access to purchasing, orders, knowledge, and support modules.
 */
function CustomerDashboardPage() {
  const { user } = useAuth();
  const { cart } = useCart();
  const [ordersCount, setOrdersCount] = useState(0);

  useEffect(() => {
    let active = true;

    getMyOrdersRequest()
      .then((data) => {
        if (active) {
          setOrdersCount(data.count ?? data.orders?.length ?? 0);
        }
      })
      .catch(() => {
        // Keep 0 fallback if order summary fetch fails
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Welcome Banner */}
      <div className="flex flex-col gap-4 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-lime-50 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <StatusBadge variant="green">
            <ShoppingBasket className="h-3.5 w-3.5" />
            Customer Workspace
          </StatusBadge>
          <h1 className="mt-3 text-2xl sm:text-3xl font-bold text-slate-900">
            Welcome, {user?.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Browse fresh produce directly from farmers, manage your cart, track
            orders, and access agricultural support.
          </p>
        </div>

        <Link
          to="/marketplace"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 transition-colors"
        >
          <ShoppingBasket className="h-4 w-4" />
          Browse Marketplace
        </Link>
      </div>

      {/* Summary Stats */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <Link
          to="/cart"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-emerald-300 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Items in Cart
            </span>
            <ShoppingCart className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {cart.totalQuantity || 0}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {cart.totalItems || 0} distinct product
            {cart.totalItems === 1 ? '' : 's'} • ₹{cart.totalAmount || 0}
          </p>
        </Link>

        <Link
          to="/orders"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-emerald-300 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              My Orders
            </span>
            <ShoppingBag className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-3 text-3xl font-bold text-emerald-700">
            {ordersCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            View order status and fulfillment details
          </p>
        </Link>
      </div>

      {/* Quick Actions */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          to="/marketplace"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-emerald-300 hover:shadow-md"
        >
          <ShoppingBasket className="h-6 w-6 text-emerald-600" />
          <h2 className="mt-3 text-base font-bold text-slate-900">
            Agricultural Marketplace
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Search crops, view product details, and add produce to your cart.
          </p>
        </Link>

        <Link
          to="/agri-info"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-emerald-300 hover:shadow-md"
        >
          <BookOpen className="h-6 w-6 text-emerald-600" />
          <h2 className="mt-3 text-base font-bold text-slate-900">
            Agricultural Info Hub
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Explore crop guides, sample market rates, and farming resources.
          </p>
        </Link>

        <Link
          to="/expert-support"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-emerald-300 hover:shadow-md"
        >
          <MessageSquareText className="h-6 w-6 text-emerald-600" />
          <h2 className="mt-3 text-base font-bold text-slate-900">
            Expert Support
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Access support guidance and platform assistance options.
          </p>
        </Link>

        <Link
          to="/complaints"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-emerald-300 hover:shadow-md"
        >
          <Flag className="h-6 w-6 text-emerald-600" />
          <h2 className="mt-3 text-base font-bold text-slate-900">
            Complaints &amp; Issues
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Submit complaints and track administrator resolution updates.
          </p>
        </Link>

        <Link
          to="/account"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-emerald-300 hover:shadow-md"
        >
          <User className="h-6 w-6 text-emerald-600" />
          <h2 className="mt-3 text-base font-bold text-slate-900">
            My Account
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            View your registered account details and session status.
          </p>
        </Link>
      </div>
    </div>
  );
}

export default CustomerDashboardPage;
