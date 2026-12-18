import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MapPin,
  Package,
  Power,
  Search,
  Sprout,
  Trash2,
  User,
  X,
} from 'lucide-react';
import AdminNav from '../../components/admin/AdminNav';
import StatusBadge from '../../components/common/StatusBadge';
import {
  deleteAdminProductRequest,
  getAdminProductsRequest,
  updateAdminProductStatusRequest,
} from '../../services/adminService';
import { resolveAssetUrl } from '../../services/api';
import { PRODUCT_CATEGORIES } from '../../utils/farmerConstants';

/**
 * Administrator Product Management page to review, filter, toggle status, or remove inappropriate listings.
 */
function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');

  const [busyId, setBusyId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAdminProductsRequest({
        search: debouncedSearch,
        category: categoryFilter,
        status: statusFilter,
        stock: stockFilter,
      });
      setProducts(data.products || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    getAdminProductsRequest({
      search: debouncedSearch,
      category: categoryFilter,
      status: statusFilter,
      stock: stockFilter,
    })
      .then((data) => {
        if (active) {
          setProducts(data.products || []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || 'Unable to load products.');
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [debouncedSearch, categoryFilter, statusFilter, stockFilter]);

  const handleToggleStatus = async (product) => {
    const nextStatus = product.status === 'active' ? 'inactive' : 'active';
    setBusyId(product._id);
    setError('');
    setActionMsg('');

    try {
      const res = await updateAdminProductStatusRequest(
        product._id,
        nextStatus
      );
      setActionMsg(res.message || 'Product listing status updated.');
      await loadProducts();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to update product status.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async (productId) => {
    setBusyId(productId);
    setError('');
    setActionMsg('');
    try {
      const res = await deleteAdminProductRequest(productId);
      setConfirmDeleteId(null);
      setActionMsg(res.message || 'Product listing removed.');
      await loadProducts();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to delete product listing.'
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <AdminNav />

      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          Marketplace Product Management
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Monitor farmer product listings, stock visibility, and activate,
          deactivate, or remove inappropriate listings.
        </p>
      </div>

      {/* Filters */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by product, crop, location, or farmer..."
            aria-label="Search products"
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

        <div className="md:col-span-3">
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">All Categories</option>
            {PRODUCT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            aria-label="Filter by stock"
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">All Stock</option>
            <option value="in_stock">In Stock</option>
            <option value="out_of_stock">Out of Stock</option>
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
            <span>Loading products...</span>
          </div>
        </div>
      ) : products.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-emerald-100 bg-white p-10 text-center shadow-xs">
          <Package className="mx-auto h-10 w-10 text-emerald-600" />
          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            No Matching Products
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            No product listings matched the current filters.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => {
            const imageUrl = product.images?.[0]
              ? resolveAssetUrl(product.images[0])
              : '';
            const isBusy = busyId === product._id;
            const isConfirming = confirmDeleteId === product._id;

            return (
              <div
                key={product._id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                <div className="h-[145px] w-full shrink-0 bg-emerald-50 flex items-center justify-center overflow-hidden">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={product.name}
                      className="h-full w-full object-cover object-center"
                    />
                  ) : (
                    <Sprout className="h-10 w-10 text-emerald-600/70" />
                  )}
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                      {product.category}
                    </span>
                    <StatusBadge
                      variant={product.status === 'active' ? 'green' : 'slate'}
                    >
                      {product.status === 'active' ? 'Active' : 'Inactive'}
                    </StatusBadge>
                  </div>

                  <h2 className="mt-2.5 text-base font-bold text-slate-900">
                    {product.name}
                  </h2>
                  <p className="text-xs font-medium text-emerald-700">
                    Crop: {product.cropType}
                  </p>

                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-[#f8faf8] p-2.5 text-xs">
                    <div>
                      <span className="block text-[11px] text-slate-500">
                        Price
                      </span>
                      <span className="font-bold text-slate-900">
                        ₹{product.price}/{product.priceUnit}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-slate-500">
                        Stock
                      </span>
                      <span className="font-semibold text-slate-900">
                        {product.availableQuantity} {product.quantityUnit}
                      </span>
                    </div>
                  </div>

                  <div className="mt-2.5 mb-3 space-y-1 text-xs text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">
                        {product.farmer?.name || 'Farmer'} (
                        {product.farmer?.email || '—'})
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">{product.location}</span>
                    </div>
                  </div>

                  <div className="mt-auto pt-3 border-t border-slate-100">
                    {isConfirming ? (
                      <div className="space-y-2">
                        <p className="text-xs font-medium text-rose-700">
                          Remove &ldquo;{product.name}&rdquo;?
                        </p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleConfirmDelete(product._id)}
                            className="flex-1 rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleStatus(product)}
                          className={`flex-1 inline-flex items-center justify-center gap-1 rounded-xl px-2.5 py-2 text-xs font-semibold transition-colors disabled:opacity-60 ${
                            product.status === 'active'
                              ? 'border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                              : 'border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                          }`}
                        >
                          <Power className="h-3.5 w-3.5" />
                          {product.status === 'active'
                            ? 'Deactivate'
                            : 'Activate'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(product._id)}
                          className="inline-flex items-center justify-center rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition-colors"
                          title="Remove listing"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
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

export default AdminProductsPage;
