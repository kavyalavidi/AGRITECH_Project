import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MapPin,
  Package,
  Save,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import AdminNav from '../../components/admin/AdminNav';
import StatusBadge from '../../components/common/StatusBadge';
import {
  getAdminOrdersRequest,
  updateAdminOrderStatusRequest,
} from '../../services/adminService';
import { resolveAssetUrl } from '../../services/api';

const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'packed',
  'shipped',
  'delivered',
  'cancelled',
];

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
 * Administrator Order Management page to inspect customer orders, search by ID/customer/seller, and update status.
 */
function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [editsById, setEditsById] = useState({});
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAdminOrdersRequest({
        search: debouncedSearch,
        status: statusFilter,
      });
      setOrders(data.orders || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load orders.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    getAdminOrdersRequest({
      search: debouncedSearch,
      status: statusFilter,
    })
      .then((data) => {
        if (active) {
          setOrders(data.orders || []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || 'Unable to load orders.');
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [debouncedSearch, statusFilter]);

  const getDraft = (order) => {
    const saved = editsById[order._id];
    return {
      status: saved?.status ?? order.status,
      statusNotes: saved?.statusNotes ?? order.statusNotes ?? '',
    };
  };

  const setDraftField = (order, field, value) => {
    const current = getDraft(order);
    setEditsById((prev) => ({
      ...prev,
      [order._id]: {
        ...current,
        [field]: value,
      },
    }));
  };

  const handleSave = async (order) => {
    const draft = getDraft(order);
    setSavingId(order._id);
    setError('');
    setActionMsg('');
    try {
      const res = await updateAdminOrderStatusRequest(order._id, draft);
      setActionMsg(res.message || 'Order updated.');
      await loadOrders();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update order.');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <AdminNav />

      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          Order Management
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Inspect real customer orders, search by order ID, customer, or seller,
          and monitor fulfillment statuses.
        </p>
      </div>

      {/* Filters */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-8">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by order ID, customer name/email, seller, or product..."
            aria-label="Search orders"
            className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-9 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="md:col-span-4">
          <select
            aria-label="Filter by order status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">All Order Statuses</option>
            {ORDER_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st.charAt(0).toUpperCase() + st.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {actionMsg && (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{actionMsg}</span>
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[38vh] items-center justify-center">
          <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Loading orders...</span>
          </div>
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-emerald-100 bg-white p-10 text-center shadow-xs">
          <ShoppingBag className="mx-auto h-10 w-10 text-emerald-600" />
          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            No Orders Found
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            No customer orders matched the selected criteria. Real orders appear
            here as customers place them from their carts.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {orders.map((order) => {
            const badge = getOrderBadge(order.status);
            const draft = getDraft(order);
            const isSaving = savingId === order._id;

            return (
              <div
                key={order._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 border-b border-slate-100 pb-4">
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
                      Placed {new Date(order.createdAt).toLocaleString()} •{' '}
                      {order.paymentMethod}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-700">
                      <span className="inline-flex items-center gap-1">
                        <User className="h-3.5 w-3.5 text-emerald-600" />
                        Customer: <strong>{order.customer?.name}</strong> (
                        {order.customer?.email})
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                        {order.deliveryDetails?.city},{' '}
                        {order.deliveryDetails?.state}
                      </span>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="block text-xs text-slate-500">Total</span>
                    <span className="text-xl font-bold text-emerald-700">
                      ₹{order.totalAmount}
                    </span>
                  </div>
                </div>

                {/* Items */}
                <div className="grid gap-2 sm:grid-cols-2">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${order._id}-item-${idx}`}
                      className="flex items-center justify-between gap-3 rounded-xl bg-[#f8faf8] p-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-emerald-100 flex items-center justify-center">
                          {item.image ? (
                            <img
                              src={resolveAssetUrl(item.image)}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Package className="h-4 w-4 text-emerald-700" />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">
                            {item.name}
                          </p>
                          <p className="text-slate-500">
                            {item.quantity} {item.quantityUnit} × ₹{item.price}/
                            {item.priceUnit} • Seller:{' '}
                            {item.seller?.name || 'Farmer'}
                          </p>
                        </div>
                      </div>
                      <span className="font-bold text-slate-900">
                        ₹{item.subtotal}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Status Update Controls */}
                <div className="grid gap-3 sm:grid-cols-12 items-end pt-2 border-t border-slate-100">
                  <div className="sm:col-span-3">
                    <label
                      htmlFor={`order-status-${order._id}`}
                      className="block text-xs font-medium text-slate-700"
                    >
                      Order Status
                    </label>
                    <select
                      id={`order-status-${order._id}`}
                      value={draft.status}
                      onChange={(e) =>
                        setDraftField(order, 'status', e.target.value)
                      }
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st.charAt(0).toUpperCase() + st.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-7">
                    <label
                      htmlFor={`order-note-${order._id}`}
                      className="block text-xs font-medium text-slate-700"
                    >
                      Status Notes
                    </label>
                    <input
                      id={`order-note-${order._id}`}
                      type="text"
                      value={draft.statusNotes}
                      onChange={(e) =>
                        setDraftField(order, 'statusNotes', e.target.value)
                      }
                      placeholder="Optional tracking or fulfillment note..."
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => handleSave(order)}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors"
                    >
                      {isSaving ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4" />
                      )}
                      Save
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default AdminOrdersPage;
