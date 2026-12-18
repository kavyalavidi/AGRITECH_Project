import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  MapPin,
  Package,
  ShoppingBag,
  XCircle,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import { resolveAssetUrl } from '../../services/api';
import {
  cancelMyOrderRequest,
  getMyOrdersRequest,
} from '../../services/orderService';

function getOrderBadge(status) {
  switch (status) {
    case 'delivered':
      return { label: 'Delivered', variant: 'green' };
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
 * Customer order history and status tracking page.
 */
function CustomerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const loadOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getMyOrdersRequest();
      setOrders(data.orders || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load your orders.');
    } finally {
      setLoading(false);
    }
  };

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
          setError(
            err.response?.data?.message || 'Unable to load your orders.'
          );
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleCancel = async (orderId) => {
    setCancellingId(orderId);
    setError('');
    try {
      await cancelMyOrderRequest(orderId);
      await loadOrders();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel order.');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/marketplace"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Marketplace
      </Link>

      <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            My Orders
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track your agricultural marketplace orders and fulfillment status.
          </p>
        </div>

        <Link
          to="/cart"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
        >
          View Cart
        </Link>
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
            <span>Loading your orders...</span>
          </div>
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-emerald-100 bg-white p-10 text-center shadow-xs">
          <ShoppingBag className="mx-auto h-10 w-10 text-emerald-600" />
          <h2 className="mt-4 text-xl font-semibold text-slate-900">
            No Orders Placed Yet
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Add fresh farm produce to your cart and place an order from the
            marketplace.
          </p>
          <Link
            to="/marketplace"
            className="mt-5 inline-flex items-center rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
          >
            Browse Marketplace
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {orders.map((order) => {
            const badge = getOrderBadge(order.status);
            return (
              <div
                key={order._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge variant={badge.variant}>
                        {badge.label}
                      </StatusBadge>
                      <span className="text-xs font-mono text-slate-500">
                        #{order._id}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-500">
                      Placed on {new Date(order.createdAt).toLocaleString()} •{' '}
                      {order.paymentMethod}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="block text-xs text-slate-500">
                      Order Total
                    </span>
                    <span className="text-lg font-bold text-emerald-700">
                      ₹{order.totalAmount}
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${order._id}-${idx}`}
                      className="flex items-center justify-between gap-3 rounded-xl bg-[#f8faf8] p-3 text-sm"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-emerald-100 flex items-center justify-center">
                          {item.image ? (
                            <img
                              src={resolveAssetUrl(item.image)}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Package className="h-5 w-5 text-emerald-700" />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">
                            {item.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {item.quantity} {item.quantityUnit} × ₹{item.price}/
                            {item.priceUnit}
                            {item.seller?.name
                              ? ` • Farmer: ${item.seller.name}`
                              : ''}
                          </p>
                        </div>
                      </div>
                      <span className="font-bold text-slate-900">
                        ₹{item.subtotal}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span>
                      {order.deliveryDetails?.fullName},{' '}
                      {order.deliveryDetails?.address},{' '}
                      {order.deliveryDetails?.city},{' '}
                      {order.deliveryDetails?.state}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Link
                      to={`/orders/${order._id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
                    >
                      Open Order Details
                    </Link>
                    {order.status === 'pending' && (
                      <button
                        type="button"
                        disabled={cancellingId === order._id}
                        onClick={() => handleCancel(order._id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        {cancellingId === order._id
                          ? 'Cancelling...'
                          : 'Cancel Order'}
                      </button>
                    )}
                  </div>
                </div>

                {order.statusNotes && (
                  <p className="rounded-xl bg-slate-50 px-3.5 py-2 text-xs text-slate-600">
                    <strong>Status Note:</strong> {order.statusNotes}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default CustomerOrdersPage;
