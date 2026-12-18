import { useEffect, useState } from 'react';
import { AlertCircle, ImagePlus, Loader2 } from 'lucide-react';
import { resolveAssetUrl } from '../../services/api';
import { PRODUCT_CATEGORIES, PRODUCT_UNITS } from '../../utils/farmerConstants';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/**
 * Reusable form component shared by AddProductPage and EditProductPage.
 */
function ProductForm({
  initialData,
  submitLabel = 'Save Product',
  submitting = false,
  serverError = '',
  onSubmit,
  onCancel,
}) {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    category: initialData?.category || PRODUCT_CATEGORIES[0],
    cropType: initialData?.cropType || '',
    price: initialData?.price ?? '',
    priceUnit: initialData?.priceUnit || 'kg',
    availableQuantity: initialData?.availableQuantity ?? '',
    quantityUnit: initialData?.quantityUnit || 'kg',
    location: initialData?.location || '',
    status: initialData?.status || 'active',
    description: initialData?.description || '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [localPreview, setLocalPreview] = useState('');
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    return () => {
      if (localPreview) {
        URL.revokeObjectURL(localPreview);
      }
    };
  }, [localPreview]);

  const existingImageUrl = initialData?.images?.[0]
    ? resolveAssetUrl(initialData.images[0])
    : '';
  const previewSrc = localPreview || existingImageUrl;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (validationError) setValidationError('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setValidationError(
        'Unsupported file type. Please choose a JPG, JPEG, PNG, or WEBP image.'
      );
      e.target.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setValidationError('Image file size must be 5 MB or less.');
      e.target.value = '';
      return;
    }

    if (localPreview) {
      URL.revokeObjectURL(localPreview);
    }

    setImageFile(file);
    setLocalPreview(URL.createObjectURL(file));
    setValidationError('');
  };

  const validate = () => {
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      return 'Product name must be at least 2 characters.';
    }
    if (!formData.cropType.trim() || formData.cropType.trim().length < 2) {
      return 'Crop type must be at least 2 characters.';
    }

    const priceNum = Number(formData.price);
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      return 'Price must be a positive number greater than 0.';
    }

    const qtyNum = Number(formData.availableQuantity);
    if (formData.availableQuantity === '' || !Number.isFinite(qtyNum) || qtyNum < 0) {
      return 'Available quantity must be 0 or greater.';
    }

    if (!formData.location.trim() || formData.location.trim().length < 2) {
      return 'Please enter the product location.';
    }
    if (!formData.description.trim() || formData.description.trim().length < 5) {
      return 'Description must be at least 5 characters.';
    }
    return '';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errorMsg = validate();
    if (errorMsg) {
      setValidationError(errorMsg);
      return;
    }

    const payload = new FormData();
    payload.append('name', formData.name.trim());
    payload.append('category', formData.category);
    payload.append('cropType', formData.cropType.trim());
    payload.append('price', String(Number(formData.price)));
    payload.append('priceUnit', formData.priceUnit);
    payload.append(
      'availableQuantity',
      String(Number(formData.availableQuantity))
    );
    payload.append('quantityUnit', formData.quantityUnit);
    payload.append('location', formData.location.trim());
    payload.append('status', formData.status);
    payload.append('description', formData.description.trim());

    if (imageFile) {
      payload.append('image', imageFile);
    }

    onSubmit(payload);
  };

  const activeError = validationError || serverError;

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {activeError && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{activeError}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="product-name"
            className="block text-sm font-medium text-slate-700"
          >
            Product Name *
          </label>
          <input
            id="product-name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g., Fresh Farm Tomatoes"
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
            required
          />
        </div>

        <div>
          <label
            htmlFor="product-category"
            className="block text-sm font-medium text-slate-700"
          >
            Category *
          </label>
          <select
            id="product-category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
          >
            {PRODUCT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="product-cropType"
            className="block text-sm font-medium text-slate-700"
          >
            Crop Type / Variety *
          </label>
          <input
            id="product-cropType"
            name="cropType"
            type="text"
            value={formData.cropType}
            onChange={handleChange}
            placeholder="e.g., Desi Tomato / Sona Masoori"
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
            required
          />
        </div>

        <div>
          <label
            htmlFor="product-location"
            className="block text-sm font-medium text-slate-700"
          >
            Farm / Pickup Location *
          </label>
          <input
            id="product-location"
            name="location"
            type="text"
            value={formData.location}
            onChange={handleChange}
            placeholder="e.g., Guntur, Andhra Pradesh"
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
            required
          />
        </div>

        <div>
          <label
            htmlFor="product-price"
            className="block text-sm font-medium text-slate-700"
          >
            Price (₹) *
          </label>
          <div className="mt-1.5 flex gap-2">
            <input
              id="product-price"
              name="price"
              type="number"
              step="0.01"
              min="0.01"
              value={formData.price}
              onChange={handleChange}
              placeholder="e.g., 40"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
              required
            />
            <select
              name="priceUnit"
              aria-label="Price unit"
              value={formData.priceUnit}
              onChange={handleChange}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
            >
              {PRODUCT_UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  per {unit}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="product-qty"
            className="block text-sm font-medium text-slate-700"
          >
            Available Quantity *
          </label>
          <div className="mt-1.5 flex gap-2">
            <input
              id="product-qty"
              name="availableQuantity"
              type="number"
              step="0.01"
              min="0"
              value={formData.availableQuantity}
              onChange={handleChange}
              placeholder="e.g., 250"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
              required
            />
            <select
              name="quantityUnit"
              aria-label="Quantity unit"
              value={formData.quantityUnit}
              onChange={handleChange}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
            >
              {PRODUCT_UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div>
        <label
          htmlFor="product-status"
          className="block text-sm font-medium text-slate-700"
        >
          Listing Status
        </label>
        <select
          id="product-status"
          name="status"
          value={formData.status}
          onChange={handleChange}
          className="mt-1.5 w-full sm:w-56 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
        >
          <option value="active">Active (Visible for listing)</option>
          <option value="inactive">Inactive (Hidden / Out of season)</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="product-description"
          className="block text-sm font-medium text-slate-700"
        >
          Product Description *
        </label>
        <textarea
          id="product-description"
          name="description"
          rows={3}
          value={formData.description}
          onChange={handleChange}
          placeholder="Describe harvest freshness, quality grade, or farming method..."
          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
          required
        />
      </div>

      <div>
        <label
          htmlFor="product-image"
          className="block text-sm font-medium text-slate-700"
        >
          Product Photograph (JPG, JPEG, PNG, WEBP — max 5 MB)
        </label>

        <div className="mt-2 flex flex-col sm:flex-row sm:items-center gap-4">
          <label
            htmlFor="product-image"
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-emerald-300 bg-emerald-50/50 px-4 py-3 text-sm font-medium text-emerald-800 hover:bg-emerald-50 transition-colors"
          >
            <ImagePlus className="h-5 w-5 text-emerald-600" />
            <span>{imageFile ? imageFile.name : 'Choose Product Image'}</span>
            <input
              id="product-image"
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          {previewSrc && (
            <img
              src={previewSrc}
              alt="Selected product preview"
              className="h-24 w-28 rounded-xl border border-slate-200 object-cover"
            />
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60 transition-colors"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default ProductForm;
