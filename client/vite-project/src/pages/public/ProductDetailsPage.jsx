import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Droplets,
  Loader2,
  MapPin,
  Minus,
  Plus,
  ShieldAlert,
  ShoppingCart,
  Sprout,
  Tractor,
  User,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { resolveAssetUrl } from '../../services/api';
import { getMarketplaceProductByIdRequest } from '../../services/marketplaceService';

/**
 * Product details page displaying full produce & farm info with customer-restricted cart controls.
 */
function ProductDetailsPage() {
  const { id } = useParams();
  const location = useLocation();
  const { isAuthenticated, user } = useAuth();
  const { cart, isBuyer, addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  useEffect(() => {
    let active = true;

    getMarketplaceProductByIdRequest(id)
      .then((data) => {
        if (active) {
          setProduct(data.product);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message ||
              'Unable to load product details.'
          );
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  const existingCartItem = cart.items?.find(
    (item) => item.product?._id === product?._id
  );
  const inCartQty = existingCartItem?.quantity || 0;
  const maxAddable = product
    ? Math.max(0, product.availableQuantity - inCartQty)
    : 0;

  const handleDecrease = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
    setActionError('');
    setActionSuccess('');
  };

  const handleIncrease = () => {
    if (!product) return;
    const cap = maxAddable > 0 ? maxAddable : product.availableQuantity;
    setQuantity((prev) => Math.min(Math.max(1, cap), prev + 1));
    setActionError('');
    setActionSuccess('');
  };

  const handleAddToCart = async () => {
    if (!product) return;
    setActionError('');
    setActionSuccess('');
    setAdding(true);

    try {
      await addItem(product._id, quantity);
      setActionSuccess(
        `Added ${quantity} ${product.quantityUnit} of ${product.name} to your cart.`
      );
      setQuantity(1);
    } catch (err) {
      setActionError(
        err.response?.data?.message || 'Failed to add product to cart.'
      );
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Loading product details...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/marketplace"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Marketplace
      </Link>

      {error || !product ? (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-xs">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
          <h1 className="mt-4 text-xl font-bold text-slate-900">
            Product Unavailable
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {error || 'This product could not be found.'}
          </p>
          <Link
            to="/marketplace"
            className="mt-5 inline-flex items-center rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Browse Marketplace
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          {/* Product Photo */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-emerald-50 shadow-xs">
              {product.images?.[0] ? (
                <img
                  src={resolveAssetUrl(product.images[0])}
                  alt={product.name}
                  className="h-72 sm:h-96 w-full object-cover object-center"
                />
              ) : (
                <div className="flex h-72 sm:h-96 w-full flex-col items-center justify-center gap-2 text-emerald-600/70">
                  <Sprout className="h-14 w-14" />
                  <span className="text-sm font-medium">
                    No Product Image Uploaded
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Product Details & Cart Controls */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-2xl border border-emerald-100 bg-white p-6 sm:p-8 shadow-sm">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge variant="green">{product.category}</StatusBadge>
                <StatusBadge
                  variant={product.availableQuantity > 0 ? 'green' : 'red'}
                >
                  {product.availableQuantity > 0 ? 'In Stock' : 'Out of Stock'}
                </StatusBadge>
              </div>

              <h1 className="mt-3 text-2xl sm:text-3xl font-bold text-slate-900">
                {product.name}
              </h1>
              <p className="mt-1 text-sm font-medium text-emerald-700">
                Crop / Variety: {product.cropType}
              </p>

              <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                {product.description}
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 rounded-xl border border-slate-200 bg-[#f8faf8] p-4">
                <div>
                  <span className="block text-xs font-medium uppercase tracking-wide text-slate-500">
                    Price
                  </span>
                  <span className="mt-1 block text-2xl font-bold text-slate-900">
                    ₹{product.price}{' '}
                    <span className="text-sm font-medium text-slate-600">
                      / {product.priceUnit}
                    </span>
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-medium uppercase tracking-wide text-slate-500">
                    Available Quantity
                  </span>
                  <span className="mt-1 block text-2xl font-bold text-emerald-700">
                    {product.availableQuantity}{' '}
                    <span className="text-sm font-medium text-slate-600">
                      {product.quantityUnit}
                    </span>
                  </span>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2 text-sm text-slate-600">
                <MapPin className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>
                  Farm / Pickup Location:{' '}
                  <strong className="text-slate-900">{product.location}</strong>
                </span>
              </div>

              {/* Cart Action Area */}
              <div className="mt-6 border-t border-slate-100 pt-6">
                {!isAuthenticated ? (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="text-sm text-emerald-900">
                      Sign in with a <strong>Customer</strong>,{' '}
                      <strong>Agricultural Shop</strong>,{' '}
                      <strong>Juice Business</strong>, or{' '}
                      <strong>Goshala</strong> account to add this product to
                      your cart.
                    </div>
                    <Link
                      to="/login"
                      state={{ from: location }}
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
                    >
                      <ShoppingCart className="h-4 w-4" />
                      Login to Buy
                    </Link>
                  </div>
                ) : !isBuyer ? (
                  <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                    <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" />
                    <span>
                      You are signed in as <strong>{user?.role}</strong>. Cart
                      functionality is restricted to authenticated Customer,
                      Agricultural Shop, Juice Business, and Goshala accounts.
                    </span>
                  </div>
                ) : product.availableQuantity <= 0 ? (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
                    This product is currently out of stock.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {actionError && (
                      <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                        <span>{actionError}</span>
                      </div>
                    )}

                    {actionSuccess && (
                      <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                          <span>{actionSuccess}</span>
                        </div>
                        <Link
                          to="/cart"
                          className="shrink-0 font-semibold text-emerald-700 hover:underline"
                        >
                          View Cart
                        </Link>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-4">
                      <div className="inline-flex items-center rounded-xl border border-slate-300 bg-white">
                        <button
                          type="button"
                          onClick={handleDecrease}
                          disabled={quantity <= 1 || adding}
                          aria-label="Decrease quantity"
                          className="p-2.5 text-slate-600 hover:text-emerald-700 disabled:opacity-40"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="min-w-[3rem] text-center text-sm font-semibold text-slate-900">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={handleIncrease}
                          disabled={
                            adding ||
                            maxAddable <= 0 ||
                            quantity >= maxAddable
                          }
                          aria-label="Increase quantity"
                          className="p-2.5 text-slate-600 hover:text-emerald-700 disabled:opacity-40"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>

                      <button
                        type="button"
                        disabled={adding || maxAddable <= 0}
                        onClick={handleAddToCart}
                        className="inline-flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:bg-slate-300 disabled:text-slate-600 transition-colors"
                      >
                        {adding ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <ShoppingCart className="h-4 w-4" />
                        )}
                        {maxAddable <= 0
                          ? 'Maximum Stock in Cart'
                          : 'Add to Cart'}
                      </button>

                      {inCartQty > 0 && (
                        <Link
                          to="/cart"
                          className="text-sm font-semibold text-emerald-700 hover:underline"
                        >
                          In Cart: {inCartQty} {product.quantityUnit} →
                        </Link>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Farmer / Farm Details Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Tractor className="h-4 w-4 text-emerald-600" />
                Farmer & Farm Information
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 text-sm">
                <div className="flex items-center gap-2 text-slate-600">
                  <User className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>
                    Farmer:{' '}
                    <strong className="text-slate-900">
                      {product.farmProfile?.farmerName ||
                        product.farmer?.name ||
                        'Verified Farmer'}
                    </strong>
                  </span>
                </div>

                {product.farmProfile?.farmName && (
                  <div className="flex items-center gap-2 text-slate-600">
                    <Sprout className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>
                      Farm:{' '}
                      <strong className="text-slate-900">
                        {product.farmProfile.farmName}
                      </strong>
                    </span>
                  </div>
                )}

                {product.farmProfile?.district && (
                  <div className="flex items-center gap-2 text-slate-600">
                    <MapPin className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>
                      Region:{' '}
                      <strong className="text-slate-900">
                        {product.farmProfile.village
                          ? `${product.farmProfile.village}, `
                          : ''}
                        {product.farmProfile.district},{' '}
                        {product.farmProfile.state}
                      </strong>
                    </span>
                  </div>
                )}

                {product.farmProfile?.soilType && (
                  <div className="flex items-center gap-2 text-slate-600">
                    <Droplets className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>
                      Soil & Irrigation:{' '}
                      <strong className="text-slate-900">
                        {product.farmProfile.soilType} /{' '}
                        {product.farmProfile.irrigationType}
                      </strong>
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductDetailsPage;
