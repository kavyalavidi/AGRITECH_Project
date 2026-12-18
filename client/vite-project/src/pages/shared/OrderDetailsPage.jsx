import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  MapPin,
  Package,
  Phone,
  ShoppingBag,
  User,
  XCircle,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import { resolveAssetUrl } from '../../services/api';
import {
  cancelMyOrderRequest,
  getMyOrderByIdRequest,
} from '../../services/orderService';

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
 * Individual buyer order details view for Customer and Agricultural Shop accounts.
 */
function OrderDetailsPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const loadOrder = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getMyOrderByIdRequest(id);
      setOrder(data.order);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load order details.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    getMyOrderByIdRequest(id)
      .then((data) => {
        if (active) {
          setOrder(data.order);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message || 'Unable to load order details.'
          );
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleCancel = async () => {
    setCancelling(true);
    setError('');
    try {
      await cancelMyOrderRequest(id);
      await loadOrder();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel order.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Loading order details...</span>
        </div>
      </div>
    );
  }

  const badge = getOrderBadge(order?.status);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/orders"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Orders
      </Link>

      {error || !order ? (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-xs">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
          <h1 className="mt-4 text-xl font-bold text-slate-900">
            Order Unavailable
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {error || 'This order could not be loaded.'}
          </p>
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-emerald-100 bg-white p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge variant={badge.variant}>{badge.label}</StatusBadge>
                <span className="text-xs font-mono text-slate-500">
                  #{order._id}
                </span>
              </div>
              <h1 className="mt-2 text-2xl font-bold text-slate-900">
                Order Details
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">
                Placed on {new Date(order.createdAt).toLocaleString()} •{' '}
                {order.paymentMethod}
              </p>
            </div>

            <div className="text-left sm:text-right">
              <span className="block text-xs text-slate-500">Order Total</span>
              <span className="text-2xl font-bold text-emerald-700">
                ₹{order.totalAmount}
              </span>
            </div>
          </div>

          {/* Delivery Details */}
          <div className="rounded-xl border border-slate-200 bg-[#f8faf8] p-4 grid gap-3 sm:grid-cols-2 text-xs sm:text-sm">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                <User className="h-4 w-4 text-emerald-600" />
                Recipient
              </div>
              <p className="text-slate-700">{order.deliveryDetails?.fullName}</p>
              <p className="flex items-center gap-1.5 text-slate-600 text-xs">
                <Phone className="h-3.5 w-3.5 text-emerald-600" />
                {order.deliveryDetails?.phone}
              </p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                <MapPin className="h-4 w-4 text-emerald-600" />
                Delivery / Pickup Address
              </div>
              <p className="text-slate-700">
                {order.deliveryDetails?.address}, {order.deliveryDetails?.city},{' '}
                {order.deliveryDetails?.state}
                {order.deliveryDetails?.pincode
                  ? ` - ${order.deliveryDetails.pincode}`
                  : ''}
              </p>
            </div>
          </div>

          {/* Ordered Items */}
          <div>
            <h2 className="text-base font-bold text-slate-900 mb-3">
              Ordered Products ({order.items.length})
            </h2>
            <div className="space-y-3">
              {order.items.map((item, idx) => (
                <div
                  key={`${order._id}-${idx}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-emerald-50 flex items-center justify-center">
                      {item.image ? (
                        <img
                          src={resolveAssetUrl(item.image)}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Package className="h-5 w-5 text-emerald-600" />
                      )}
                    </div>
                    <div>
                      <Link
                        to={`/marketplace/${item.product}`}
                        className="font-semibold text-slate-900 hover:text-emerald-700"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {item.quantity} {item.quantityUnit} × ₹{item.price} /{' '}
                        {item.priceUnit}
                        {item.seller?.name
                          ? ` • Seller: ${item.seller.name}`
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
          </div>

          {order.statusNotes && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-xs sm:text-sm text-emerald-900">
              <strong>Status Note:</strong> {order.statusNotes}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
            >
              <ShoppingBag className="h-4 w-4" />
              Continue Shopping
            </Link>

            {order.status === 'pending' && (
              <button
                type="button"
                disabled={cancelling}
                onClick={handleCancel}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60 transition-colors"
              >
                <XCircle className="h-4 w-4" />
                {cancelling ? 'Cancelling...' : 'Cancel Order'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default OrderDetailsPage;
