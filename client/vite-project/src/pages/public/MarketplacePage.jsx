import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  Loader2,
  MapPin,
  Search,
  ShoppingBasket,
  ShoppingCart,
  Sprout,
  Tag,
  User,
  X,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { resolveAssetUrl } from '../../services/api';
import { getMarketplaceProductsRequest } from '../../services/marketplaceService';
import { PRODUCT_CATEGORIES } from '../../utils/farmerConstants';

const CATEGORY_OPTIONS = ['All', ...PRODUCT_CATEGORIES];

/**
 * Public agricultural marketplace displaying active farmer produce with search,
 * category filtering, product detail links, and customer-restricted cart actions.
 */
function MarketplacePage() {
  const { isAuthenticated, user } = useAuth();
  const { cart, isBuyer, addItem } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlCategory = searchParams.get('category');
  const selectedCategory = CATEGORY_OPTIONS.includes(urlCategory)
    ? urlCategory
    : 'All';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchInput, setSearchInput] = useState(
    () => searchParams.get('search') || ''
  );
  const [debouncedSearch, setDebouncedSearch] = useState(
    () => searchParams.get('search')?.trim() || ''
  );

  const [addingId, setAddingId] = useState(null);
  const [addedId, setAddedId] = useState(null);
  const [cartFeedback, setCartFeedback] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;

    async function fetchProducts() {
      setLoading(true);
      setError('');
      try {
        const data = await getMarketplaceProductsRequest({
          search: debouncedSearch,
          category: selectedCategory,
        });
        if (active) {
          setProducts(data.products || []);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              'Unable to load marketplace products right now.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchProducts();

    return () => {
      active = false;
    };
  }, [debouncedSearch, selectedCategory]);

  const getCartQtyForProduct = (productId) => {
    const match = cart.items?.find((item) => item.product?._id === productId);
    return match ? match.quantity : 0;
  };

  const handleAddToCart = async (product) => {
    setCartFeedback('');

    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }

    if (!isBuyer) {
      setCartFeedback(
        'Only authenticated Customer, Agricultural Shop, Juice Business, and Goshala accounts can add products to a cart.'
      );
      return;
    }

    setAddingId(product._id);
    try {
      await addItem(product._id, 1);
      setAddedId(product._id);
      setTimeout(() => {
        setAddedId((prev) => (prev === product._id ? null : prev));
      }, 1500);
    } catch (err) {
      setCartFeedback(
        err.response?.data?.message || 'Unable to add product to cart.'
      );
    } finally {
      setAddingId(null);
    }
  };

  const handleCategoryChange = (category) => {
    const next = new URLSearchParams(searchParams);
    if (category === 'All') {
      next.delete('category');
    } else {
      next.set('category', category);
    }
    setSearchParams(next, { replace: true });
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="flex flex-col gap-4 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-lime-50 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <StatusBadge variant="green">
            <ShoppingBasket className="h-3.5 w-3.5" />
            Direct Farm-to-Customer Market
          </StatusBadge>
          <h1 className="mt-3 text-2xl sm:text-3xl font-bold text-slate-900">
            Agricultural Marketplace
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Browse fresh crops and produce listed directly by verified farmers.
          </p>
        </div>

        {isBuyer ? (
          <Link
            to="/cart"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 transition-colors"
          >
            <ShoppingCart className="h-4 w-4" />
            My Cart ({cart.totalQuantity || 0})
          </Link>
        ) : !isAuthenticated ? (
          <Link
            to="/login"
            state={{ from: location }}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
          >
            <ShoppingCart className="h-4 w-4" />
            Login to Shop
          </Link>
        ) : (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-800">
            Signed in as {user?.role}. Cart ordering is available for Customer,
            Agricultural Shop, Juice Business, and Goshala accounts.
          </div>
        )}
      </div>

      {/* Search & Category Filters */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search crops, product names, varieties, or farm locations..."
              aria-label="Search marketplace products"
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

          {(searchInput || selectedCategory !== 'All') && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Reset Filters
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 mr-1">
            <Tag className="h-3.5 w-3.5 text-emerald-600" />
            Category:
          </span>
          {CATEGORY_OPTIONS.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleCategoryChange(category)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'border border-slate-200 bg-[#f8faf8] text-slate-700 hover:border-emerald-300 hover:bg-emerald-50'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {cartFeedback && (
        <div className="mt-5 flex items-start justify-between gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <span>{cartFeedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setCartFeedback('')}
            className="text-rose-500 hover:text-rose-700"
            aria-label="Dismiss message"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Results Count */}
      {!loading && !error && (
        <div className="mt-5 flex items-center justify-between text-xs text-slate-500">
          <span>
            Showing <strong className="text-slate-800">{products.length}</strong>{' '}
            active product{products.length === 1 ? '' : 's'}
            {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
            {debouncedSearch ? ` matching "${debouncedSearch}"` : ''}
          </span>
        </div>
      )}

      {/* Product Grid */}
      {loading ? (
        <div className="flex min-h-[38vh] items-center justify-center">
          <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Loading fresh produce...</span>
          </div>
        </div>
      ) : products.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-emerald-100 bg-white p-10 text-center shadow-xs">
          <Sprout className="mx-auto h-10 w-10 text-emerald-600" />
          <h2 className="mt-4 text-xl font-semibold text-slate-900">
            No Matching Products Found
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            {debouncedSearch || selectedCategory !== 'All'
              ? 'Try clearing your search or selecting a different category.'
              : 'Farmers have not listed any active products yet. Please check back soon.'}
          </p>
          {(debouncedSearch || selectedCategory !== 'All') && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              Show All Products
            </button>
          )}
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => {
            const imageUrl = product.images?.[0]
              ? resolveAssetUrl(product.images[0])
              : '';
            const outOfStock = product.availableQuantity <= 0;
            const inCartQty = getCartQtyForProduct(product._id);
            const isAdding = addingId === product._id;
            const justAdded = addedId === product._id;
            const sellerLabel =
              product.farmProfile?.farmName ||
              product.farmer?.name ||
              'Verified Farmer';

            return (
              <div
                key={product._id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:border-emerald-200 hover:shadow-md"
              >
                <Link
                  to={`/marketplace/${product._id}`}
                  className="h-[145px] w-full shrink-0 bg-emerald-50 flex items-center justify-center overflow-hidden"
                >
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={product.name}
                      className="h-full w-full object-cover object-center"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1 text-emerald-600/70">
                      <Sprout className="h-10 w-10" />
                      <span className="text-xs font-medium">No Image</span>
                    </div>
                  )}
                </Link>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                      {product.category}
                    </span>
                    <StatusBadge variant={outOfStock ? 'red' : 'green'}>
                      {outOfStock ? 'Out of Stock' : 'Available'}
                    </StatusBadge>
                  </div>

                  <Link
                    to={`/marketplace/${product._id}`}
                    className="mt-2.5 text-base font-bold text-slate-900 hover:text-emerald-700 transition-colors"
                  >
                    {product.name}
                  </Link>
                  <p className="text-xs font-medium text-emerald-700">
                    Crop: {product.cropType}
                  </p>

                  <p className="mt-1.5 line-clamp-2 text-xs sm:text-sm text-slate-600">
                    {product.description}
                  </p>

                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-[#f8faf8] p-2.5 text-xs sm:text-sm">
                    <div>
                      <span className="block text-[11px] text-slate-500">
                        Price
                      </span>
                      <span className="font-bold text-slate-900">
                        ₹{product.price} / {product.priceUnit}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-slate-500">
                        Available
                      </span>
                      <span className="font-semibold text-slate-900">
                        {product.availableQuantity} {product.quantityUnit}
                      </span>
                    </div>
                  </div>

                  <div className="mt-2.5 mb-3 space-y-1 text-xs text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">{sellerLabel}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">{product.location}</span>
                    </div>
                  </div>

                  <div className="mt-auto pt-3 border-t border-slate-100 flex gap-2">
                    <Link
                      to={`/marketplace/${product._id}`}
                      className="flex-1 inline-flex items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
                    >
                      View Details
                    </Link>

                    {!isAuthenticated ? (
                      <Link
                        to="/login"
                        state={{ from: location }}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-2.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
                      >
                        <ShoppingCart className="h-3.5 w-3.5 shrink-0" />
                        Login to Buy
                      </Link>
                    ) : isBuyer ? (
                      <button
                        type="button"
                        disabled={outOfStock || isAdding}
                        onClick={() => handleAddToCart(product)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-2.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:bg-slate-300 disabled:text-slate-600 transition-colors"
                      >
                        {isAdding ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
                        ) : justAdded ? (
                          <Check className="h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <ShoppingCart className="h-3.5 w-3.5 shrink-0" />
                        )}
                        {outOfStock
                          ? 'Out of Stock'
                          : justAdded
                            ? 'Added'
                            : inCartQty > 0
                              ? `Add (${inCartQty})`
                              : 'Add to Cart'}
                      </button>
                    ) : (
                      <span
                        title="Cart is restricted to Buyer accounts"
                        className="flex-1 inline-flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-center text-[11px] font-medium text-slate-500"
                      >
                        Buyers Only
                      </span>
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

export default MarketplacePage;
