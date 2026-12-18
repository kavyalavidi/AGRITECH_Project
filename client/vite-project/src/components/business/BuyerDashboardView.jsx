import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  Loader2,
  Mail,
  Phone,
  ShoppingBag,
  ShoppingBasket,
  ShoppingCart,
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { getMyOrdersRequest } from '../../services/orderService';

function getOrderBadge(status) {
  switch (status) {
    case 'delivered':
    case 'confirmed':
    case 'packed':
    case 'shipped':
      return {
        label: status.charAt(0).toUpperCase() + status.slice(1),
        variant: 'green',
      };
    case 'cancelled':
      return { label: 'Cancelled', variant: 'red' };
    default:
      return { label: 'Pending', variant: 'amber' };
  }
}

/**
 * Shared buyer dashboard view used by business buyer roles (Agricultural Shop and Juice Business),
 * displaying account details, real order stats, recent orders, and quick navigation.
 */
function BuyerDashboardView({
  portalLabel,
  portalIcon: PortalIcon,
  welcomeSubtitle,
  loadingLabel,
  errorMessage,
  primaryCtaLabel = 'Browse Marketplace',
  primaryCtaTo = '/marketplace',
  secondaryProduceCta = null,
  totalOrdersSubtitle,
  pendingOrdersSubtitle,
  completedOrdersSubtitle,
  marketplaceCardTitle = 'Marketplace',
  marketplaceCardTo = '/marketplace',
  marketplaceCardDescription,
  recentOrdersSubtitle,
  emptyOrdersDescription = 'Browse the marketplace to add farm produce to your cart and place your first order.',
}) {
  const { user } = useAuth();
  const { cart } = useCart();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    getMyOrdersRequest()
      .then((data) => {
        if (active) {
          setOrders(data.orders || []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || errorMessage);
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [errorMessage]);

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) =>
    ['pending', 'confirmed', 'packed', 'shipped'].includes(o.status)
  ).length;
  const completedOrders = orders.filter((o) => o.status === 'delivered').length;
  const recentOrders = orders.slice(0, 5);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>{loadingLabel}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Welcome Banner + Account Info */}
      <div className="flex flex-col gap-5 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-lime-50 p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <StatusBadge variant="green">
            {PortalIcon && <PortalIcon className="h-3.5 w-3.5" />}
            {portalLabel}
          </StatusBadge>
          <h1 className="mt-3 text-2xl sm:text-3xl font-bold text-slate-900">
            Welcome, {user?.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{welcomeSubtitle}</p>
          <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-emerald-600" />
              {user?.email}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-emerald-600" />
              {user?.phone}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to={primaryCtaTo}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 transition-colors"
          >
            <ShoppingBasket className="h-4 w-4" />
            {primaryCtaLabel}
          </Link>
          {secondaryProduceCta && (
            <Link
              to={secondaryProduceCta.to}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
            >
              {secondaryProduceCta.label}
            </Link>
          )}
          <Link
            to="/cart"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
          >
            <ShoppingCart className="h-4 w-4" />
            My Cart ({cart.totalQuantity || 0})
          </Link>
        </div>
      </div>

      {error && (
        <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Real Order Statistics */}
      <div className="mt-8 grid gap-5 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Total Orders
            </span>
            <ShoppingBag className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {totalOrders}
          </p>
          <p className="mt-1 text-xs text-slate-500">{totalOrdersSubtitle}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Pending &amp; Active Orders
            </span>
            <Clock className="h-5 w-5 text-amber-600" />
          </div>
          <p className="mt-3 text-3xl font-bold text-amber-700">
            {pendingOrders}
          </p>
          <p className="mt-1 text-xs text-slate-500">{pendingOrdersSubtitle}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Completed Orders
            </span>
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-3 text-3xl font-bold text-emerald-700">
            {completedOrders}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {completedOrdersSubtitle}
          </p>
        </div>
      </div>

      {/* Quick Navigation */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          to={marketplaceCardTo}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-emerald-300 hover:shadow-md"
        >
          <ShoppingBasket className="h-6 w-6 text-emerald-600" />
          <h2 className="mt-3 text-base font-bold text-slate-900">
            {marketplaceCardTitle}
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            {marketplaceCardDescription}
          </p>
        </Link>

        <Link
          to="/cart"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-emerald-300 hover:shadow-md"
        >
          <ShoppingCart className="h-6 w-6 text-emerald-600" />
          <h2 className="mt-3 text-base font-bold text-slate-900">
            My Cart ({cart.totalQuantity || 0})
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Current total: ₹{cart.totalAmount || 0}. Adjust items or place order.
          </p>
        </Link>

        <Link
          to="/orders"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-emerald-300 hover:shadow-md"
        >
          <ShoppingBag className="h-6 w-6 text-emerald-600" />
          <h2 className="mt-3 text-base font-bold text-slate-900">My Orders</h2>
          <p className="mt-1 text-xs text-slate-600">
            Review order history, quantities, totals, and delivery status.
          </p>
        </Link>

        <Link
          to="/complaints"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-emerald-300 hover:shadow-md"
        >
          <Flag className="h-6 w-6 text-emerald-600" />
          <h2 className="mt-3 text-base font-bold text-slate-900">
            Complaints
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Submit issues and track administrator resolution updates.
          </p>
        </Link>
      </div>

      {/* Recent Orders */}
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Recent Orders</h2>
            <p className="text-xs text-slate-500">{recentOrdersSubtitle}</p>
          </div>
          <Link
            to="/orders"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-emerald-700 hover:underline"
          >
            View All Orders
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="py-8 text-center">
            <ShoppingBag className="mx-auto h-9 w-9 text-emerald-600/70" />
            <p className="mt-3 text-sm font-medium text-slate-800">
              No orders placed yet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {emptyOrdersDescription}
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {recentOrders.map((order) => {
              const badge = getOrderBadge(order.status);
              return (
                <div
                  key={order._id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#f8faf8] p-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge variant={badge.variant}>
                        {badge.label}
                      </StatusBadge>
                      <span className="text-xs font-mono text-slate-500">
                        #{order._id}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      {order.items.length} item
                      {order.items.length === 1 ? '' : 's'} • Placed{' '}
                      {new Date(order.createdAt).toLocaleDateString()} •{' '}
                      {order.paymentMethod}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <span className="text-base font-bold text-emerald-700">
                      ₹{order.totalAmount}
                    </span>
                    <Link
                      to={`/orders/${order._id}`}
                      className="rounded-xl border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
                    >
                      Open Details
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default BuyerDashboardView;
