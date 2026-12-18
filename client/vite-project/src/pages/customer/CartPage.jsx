import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingBasket,
  ShoppingCart,
  Sprout,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { resolveAssetUrl } from '../../services/api';
import { placeOrderRequest } from '../../services/orderService';

/**
 * Authenticated customer shopping cart page supporting quantity updates and item removal.
 */
function CartPage() {
  const { user } = useAuth();
  const { cart, loading, refreshCart, updateItemQuantity, removeItem, clearCart } =
    useCart();
  const navigate = useNavigate();

  const [busyProductId, setBusyProductId] = useState(null);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState('');

  const [delivery, setDelivery] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    paymentMethod: 'Cash on Delivery',
  });
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState('');

  const handleUpdateQty = async (productId, nextQty) => {
    setError('');
    setBusyProductId(productId);
    try {
      await updateItemQuantity(productId, nextQty);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to update item quantity.'
      );
    } finally {
      setBusyProductId(null);
    }
  };

  const handleRemove = async (productId) => {
    setError('');
    setBusyProductId(productId);
    try {
      await removeItem(productId);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to remove item.');
    } finally {
      setBusyProductId(null);
    }
  };

  const handleClear = async () => {
    setError('');
    setClearing(true);
    try {
      await clearCart();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to clear cart.');
    } finally {
      setClearing(false);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (
      !delivery.fullName.trim() ||
      !delivery.phone.trim() ||
      !delivery.address.trim() ||
      !delivery.city.trim() ||
      !delivery.state.trim()
    ) {
      setError(
        'Please enter full name, contact phone, address, city, and state to place your order.'
      );
      return;
    }

    setError('');
    setOrderSuccess('');
    setPlacingOrder(true);
    try {
      const res = await placeOrderRequest({
        fullName: delivery.fullName.trim(),
        phone: delivery.phone.trim(),
        address: delivery.address.trim(),
        city: delivery.city.trim(),
        state: delivery.state.trim(),
        pincode: delivery.pincode.trim(),
        paymentMethod: delivery.paymentMethod,
      });
      await refreshCart();
      setOrderSuccess(res.message || 'Order placed successfully!');
      navigate('/orders', { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to place order. Please review your cart.'
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Loading your cart...</span>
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
        Continue Shopping in Marketplace
      </Link>

      <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            My Shopping Cart
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review selected farm products and adjust quantities.
          </p>
        </div>

        {cart.items?.length > 0 && (
          <button
            type="button"
            disabled={clearing}
            onClick={handleClear}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
            {clearing ? 'Clearing...' : 'Clear Cart'}
          </button>
        )}
      </div>

      {error && (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {!cart.items || cart.items.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-emerald-100 bg-white p-10 text-center shadow-xs">
          <ShoppingCart className="mx-auto h-10 w-10 text-emerald-600" />
          <h2 className="mt-4 text-xl font-semibold text-slate-900">
            Your Cart is Empty
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Explore fresh vegetables, fruits, grains, and spices directly from
            farmers in the marketplace.
          </p>
          <Link
            to="/marketplace"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
          >
            <ShoppingBasket className="h-4 w-4" />
            Browse Marketplace
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Cart Items */}
          <div className="lg:col-span-8 space-y-4">
            {cart.items.map(({ product, quantity, subtotal }) => {
              const imageUrl = product.images?.[0]
                ? resolveAssetUrl(product.images[0])
                : '';
              const isBusy = busyProductId === product._id;

              return (
                <div
                  key={product._id}
                  className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
                >
                  <Link
                    to={`/marketplace/${product._id}`}
                    className="h-28 w-full sm:w-32 shrink-0 overflow-hidden rounded-xl bg-emerald-50 flex items-center justify-center"
                  >
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={product.name}
                        className="h-full w-full object-cover object-center"
                      />
                    ) : (
                      <Sprout className="h-8 w-8 text-emerald-600/70" />
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-medium text-emerald-700">
                          {product.category} • {product.cropType}
                        </span>
                        <Link
                          to={`/marketplace/${product._id}`}
                          className="block text-base font-bold text-slate-900 hover:text-emerald-700"
                        >
                          {product.name}
                        </Link>
                        <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                          <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                          <span>{product.location}</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-base font-bold text-slate-900">
                          ₹{subtotal}
                        </p>
                        <p className="text-xs text-slate-500">
                          ₹{product.price} / {product.priceUnit}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                      <div className="flex items-center gap-3">
                        <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white">
                          <button
                            type="button"
                            disabled={isBusy || quantity <= 1}
                            onClick={() =>
                              handleUpdateQty(product._id, quantity - 1)
                            }
                            aria-label={`Decrease ${product.name} quantity`}
                            className="p-1.5 text-slate-600 hover:text-emerald-700 disabled:opacity-40"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[2.5rem] text-center text-xs font-semibold text-slate-900">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            disabled={
                              isBusy || quantity >= product.availableQuantity
                            }
                            onClick={() =>
                              handleUpdateQty(product._id, quantity + 1)
                            }
                            aria-label={`Increase ${product.name} quantity`}
                            className="p-1.5 text-slate-600 hover:text-emerald-700 disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="text-xs text-slate-500">
                          Stock: {product.availableQuantity}{' '}
                          {product.quantityUnit}
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleRemove(product._id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary Card */}
          <div className="lg:col-span-4">
              <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm space-y-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Order Summary &amp; Checkout
                </h2>

                <dl className="mt-4 space-y-2.5 border-b border-slate-100 pb-4 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-slate-600">Distinct Products</dt>
                    <dd className="font-semibold text-slate-900">
                      {cart.totalItems}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-600">Total Units</dt>
                    <dd className="font-semibold text-slate-900">
                      {cart.totalQuantity}
                    </dd>
                  </div>
                  <div className="flex justify-between text-base">
                    <dt className="font-semibold text-slate-900">
                      Order Total
                    </dt>
                    <dd className="font-bold text-emerald-700">
                      ₹{cart.totalAmount}
                    </dd>
                  </div>
                </dl>
              </div>

              {orderSuccess && (
                <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{orderSuccess}</span>
                </div>
              )}

              <form onSubmit={handlePlaceOrder} className="space-y-3" noValidate>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Delivery / Pickup Details
                </p>

                <input
                  type="text"
                  value={delivery.fullName}
                  onChange={(e) =>
                    setDelivery((p) => ({ ...p, fullName: e.target.value }))
                  }
                  placeholder="Recipient Full Name *"
                  aria-label="Recipient full name"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                  required
                />
                <input
                  type="tel"
                  value={delivery.phone}
                  onChange={(e) =>
                    setDelivery((p) => ({ ...p, phone: e.target.value }))
                  }
                  placeholder="Contact Phone *"
                  aria-label="Contact phone"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                  required
                />
                <input
                  type="text"
                  value={delivery.address}
                  onChange={(e) =>
                    setDelivery((p) => ({ ...p, address: e.target.value }))
                  }
                  placeholder="Street / House Address *"
                  aria-label="Delivery address"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                  required
                />

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={delivery.city}
                    onChange={(e) =>
                      setDelivery((p) => ({ ...p, city: e.target.value }))
                    }
                    placeholder="City / Town *"
                    aria-label="City"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                    required
                  />
                  <input
                    type="text"
                    value={delivery.state}
                    onChange={(e) =>
                      setDelivery((p) => ({ ...p, state: e.target.value }))
                    }
                    placeholder="State *"
                    aria-label="State"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    value={delivery.pincode}
                    onChange={(e) =>
                      setDelivery((p) => ({ ...p, pincode: e.target.value }))
                    }
                    placeholder="Pincode"
                    aria-label="Pincode"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                  />
                  <select
                    value={delivery.paymentMethod}
                    onChange={(e) =>
                      setDelivery((p) => ({
                        ...p,
                        paymentMethod: e.target.value,
                      }))
                    }
                    aria-label="Payment method"
                    className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="Cash on Delivery">Cash on Delivery</option>
                    <option value="Pay on Pickup">Pay on Pickup</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={placingOrder}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60 transition-colors"
                >
                  {placingOrder ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ShoppingBag className="h-4 w-4" />
                  )}
                  Place Order (₹{cart.totalAmount})
                </button>
              </form>

              <Link
                to="/orders"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
              >
                <ShoppingBasket className="h-4 w-4" />
                View My Orders
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CartPage;
