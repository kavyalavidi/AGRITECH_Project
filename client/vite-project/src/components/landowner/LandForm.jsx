import { useEffect, useState } from 'react';
import { AlertCircle, ImagePlus, Loader2, X } from 'lucide-react';
import { resolveAssetUrl } from '../../services/api';
import { LAND_AREA_UNITS, SOIL_TYPES } from '../../utils/farmerConstants';
import {
  COMMON_LAND_FACILITIES,
  LEASE_PRICE_PERIODS,
  WATER_AVAILABILITY_OPTIONS,
} from '../../utils/landConstants';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_IMAGES = 5;

/**
 * Reusable form component shared by AddLandPage and EditLandPage.
 */
function LandForm({
  initialData,
  submitLabel = 'Save Land Listing',
  submitting = false,
  serverError = '',
  onSubmit,
  onCancel,
}) {
  const initialFacilities = Array.isArray(initialData?.facilities)
    ? initialData.facilities
    : [];
  const customOnly = initialFacilities.filter(
    (f) => !COMMON_LAND_FACILITIES.includes(f)
  );

  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    village: initialData?.location?.village || '',
    district: initialData?.location?.district || '',
    state: initialData?.location?.state || '',
    totalArea: initialData?.totalArea ?? '',
    areaUnit: initialData?.areaUnit || LAND_AREA_UNITS[0],
    soilType: initialData?.soilType || SOIL_TYPES[0],
    waterAvailability:
      initialData?.waterAvailability || WATER_AVAILABILITY_OPTIONS[0],
    expectedLeasePrice: initialData?.expectedLeasePrice ?? '',
    pricePeriod: initialData?.pricePeriod || LEASE_PRICE_PERIODS[1],
    leaseDuration: initialData?.leaseDuration || '',
    availabilityStatus: initialData?.availabilityStatus || 'available',
    description: initialData?.description || '',
  });

  const [selectedFacilities, setSelectedFacilities] = useState(
    initialFacilities.filter((f) => COMMON_LAND_FACILITIES.includes(f))
  );
  const [customFacilities, setCustomFacilities] = useState(
    customOnly.join(', ')
  );

  const [retainedImages, setRetainedImages] = useState(
    Array.isArray(initialData?.images) ? initialData.images : []
  );
  const [newFiles, setNewFiles] = useState([]);
  const [newPreviews, setNewPreviews] = useState([]);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    return () => {
      for (const url of newPreviews) {
        URL.revokeObjectURL(url);
      }
    };
  }, [newPreviews]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (validationError) setValidationError('');
  };

  const toggleFacility = (facility) => {
    setSelectedFacilities((prev) =>
      prev.includes(facility)
        ? prev.filter((item) => item !== facility)
        : [...prev, facility]
    );
  };

  const handleFilesChange = (e) => {
    const picked = Array.from(e.target.files || []);
    if (picked.length === 0) return;

    const totalCurrent = retainedImages.length + newFiles.length;
    if (totalCurrent + picked.length > MAX_IMAGES) {
      setValidationError(
        `You can upload up to ${MAX_IMAGES} photographs per land listing.`
      );
      e.target.value = '';
      return;
    }

    for (const file of picked) {
      if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
        setValidationError(
          'Only JPG, JPEG, PNG, and WEBP image files are allowed.'
        );
        e.target.value = '';
        return;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        setValidationError('Each image file must be 5 MB or less.');
        e.target.value = '';
        return;
      }
    }

    const previewUrls = picked.map((file) => URL.createObjectURL(file));
    setNewFiles((prev) => [...prev, ...picked]);
    setNewPreviews((prev) => [...prev, ...previewUrls]);
    setValidationError('');
    e.target.value = '';
  };

  const handleRemoveRetained = (imgPath) => {
    setRetainedImages((prev) => prev.filter((p) => p !== imgPath));
  };

  const handleRemoveNewFile = (idx) => {
    URL.revokeObjectURL(newPreviews[idx]);
    setNewFiles((prev) => prev.filter((_, i) => i !== idx));
    setNewPreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  const validate = () => {
    if (!formData.title.trim() || formData.title.trim().length < 3) {
      return 'Land title must be at least 3 characters.';
    }
    if (!formData.village.trim()) {
      return 'Village name is required.';
    }
    if (!formData.district.trim()) {
      return 'District is required.';
    }
    if (!formData.state.trim()) {
      return 'State is required.';
    }

    const areaNum = Number(formData.totalArea);
    if (!Number.isFinite(areaNum) || areaNum <= 0) {
      return 'Total land area must be greater than 0.';
    }

    const priceNum = Number(formData.expectedLeasePrice);
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      return 'Expected lease price must be greater than 0.';
    }

    if (
      !formData.leaseDuration.trim() ||
      formData.leaseDuration.trim().length < 2
    ) {
      return 'Please enter the lease duration (e.g., 1 Year or 2 Years).';
    }

    if (
      !formData.description.trim() ||
      formData.description.trim().length < 10
    ) {
      return 'Description must be at least 10 characters.';
    }
    return '';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errMsg = validate();
    if (errMsg) {
      setValidationError(errMsg);
      return;
    }

    const extraFacilities = customFacilities
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    const mergedFacilities = [
      ...new Set([...selectedFacilities, ...extraFacilities]),
    ];

    const payload = new FormData();
    payload.append('title', formData.title.trim());
    payload.append('village', formData.village.trim());
    payload.append('district', formData.district.trim());
    payload.append('state', formData.state.trim());
    payload.append('totalArea', String(Number(formData.totalArea)));
    payload.append('areaUnit', formData.areaUnit);
    payload.append('soilType', formData.soilType);
    payload.append('waterAvailability', formData.waterAvailability);
    payload.append('facilities', JSON.stringify(mergedFacilities));
    payload.append(
      'expectedLeasePrice',
      String(Number(formData.expectedLeasePrice))
    );
    payload.append('pricePeriod', formData.pricePeriod);
    payload.append('leaseDuration', formData.leaseDuration.trim());
    payload.append('availabilityStatus', formData.availabilityStatus);
    payload.append('description', formData.description.trim());

    if (initialData) {
      payload.append('retainedImages', JSON.stringify(retainedImages));
    }

    for (const file of newFiles) {
      payload.append('images', file);
    }

    onSubmit(payload);
  };

  const activeError = validationError || serverError;
  const totalPhotosCount = retainedImages.length + newFiles.length;

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {activeError && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{activeError}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="land-title"
            className="block text-sm font-medium text-slate-700"
          >
            Land Title *
          </label>
          <input
            id="land-title"
            name="title"
            type="text"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g., Fertile 5-Acre Irrigated Plot near Canal"
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
            required
          />
        </div>

        <div>
          <label
            htmlFor="land-village"
            className="block text-sm font-medium text-slate-700"
          >
            Village *
          </label>
          <input
            id="land-village"
            name="village"
            type="text"
            value={formData.village}
            onChange={handleChange}
            placeholder="e.g., Tenali"
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
            required
          />
        </div>

        <div>
          <label
            htmlFor="land-district"
            className="block text-sm font-medium text-slate-700"
          >
            District *
          </label>
          <input
            id="land-district"
            name="district"
            type="text"
            value={formData.district}
            onChange={handleChange}
            placeholder="e.g., Guntur"
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
            required
          />
        </div>

        <div>
          <label
            htmlFor="land-state"
            className="block text-sm font-medium text-slate-700"
          >
            State *
          </label>
          <input
            id="land-state"
            name="state"
            type="text"
            value={formData.state}
            onChange={handleChange}
            placeholder="e.g., Andhra Pradesh"
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
            required
          />
        </div>

        <div>
          <label
            htmlFor="land-totalArea"
            className="block text-sm font-medium text-slate-700"
          >
            Total Area *
          </label>
          <div className="mt-1.5 flex gap-2">
            <input
              id="land-totalArea"
              name="totalArea"
              type="number"
              step="0.01"
              min="0.01"
              value={formData.totalArea}
              onChange={handleChange}
              placeholder="e.g., 5"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
              required
            />
            <select
              name="areaUnit"
              aria-label="Land area unit"
              value={formData.areaUnit}
              onChange={handleChange}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
            >
              {LAND_AREA_UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="land-soilType"
            className="block text-sm font-medium text-slate-700"
          >
            Soil Type *
          </label>
          <select
            id="land-soilType"
            name="soilType"
            value={formData.soilType}
            onChange={handleChange}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
          >
            {SOIL_TYPES.map((soil) => (
              <option key={soil} value={soil}>
                {soil}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="land-waterAvailability"
            className="block text-sm font-medium text-slate-700"
          >
            Water Availability *
          </label>
          <select
            id="land-waterAvailability"
            name="waterAvailability"
            value={formData.waterAvailability}
            onChange={handleChange}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
          >
            {WATER_AVAILABILITY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="land-expectedLeasePrice"
            className="block text-sm font-medium text-slate-700"
          >
            Expected Lease Price (₹) *
          </label>
          <div className="mt-1.5 flex gap-2">
            <input
              id="land-expectedLeasePrice"
              name="expectedLeasePrice"
              type="number"
              min="1"
              step="1"
              value={formData.expectedLeasePrice}
              onChange={handleChange}
              placeholder="e.g., 45000"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
              required
            />
            <select
              name="pricePeriod"
              aria-label="Lease price period"
              value={formData.pricePeriod}
              onChange={handleChange}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
            >
              {LEASE_PRICE_PERIODS.map((period) => (
                <option key={period} value={period}>
                  {period}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="land-leaseDuration"
            className="block text-sm font-medium text-slate-700"
          >
            Lease Duration *
          </label>
          <input
            id="land-leaseDuration"
            name="leaseDuration"
            type="text"
            value={formData.leaseDuration}
            onChange={handleChange}
            placeholder="e.g., 1 Year / 3 Years / Kharif Season"
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
            required
          />
        </div>

        <div>
          <label
            htmlFor="land-availabilityStatus"
            className="block text-sm font-medium text-slate-700"
          >
            Availability Status
          </label>
          <select
            id="land-availabilityStatus"
            name="availabilityStatus"
            value={formData.availabilityStatus}
            onChange={handleChange}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
          >
            <option value="available">Available for Lease</option>
            <option value="leased">Leased</option>
            <option value="unavailable">Temporarily Unavailable</option>
          </select>
        </div>
      </div>

      {/* Available Facilities */}
      <div>
        <span className="block text-sm font-medium text-slate-700">
          Available Facilities
        </span>
        <div className="mt-2 flex flex-wrap gap-2">
          {COMMON_LAND_FACILITIES.map((facility) => {
            const active = selectedFacilities.includes(facility);
            return (
              <button
                key={facility}
                type="button"
                onClick={() => toggleFacility(facility)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-emerald-600 text-white'
                    : 'border border-slate-200 bg-[#f8faf8] text-slate-700 hover:border-emerald-300 hover:bg-emerald-50'
                }`}
              >
                {facility}
              </button>
            );
          })}
        </div>
        <input
          type="text"
          value={customFacilities}
          onChange={(e) => setCustomFacilities(e.target.value)}
          placeholder="Other facilities (comma-separated, optional)"
          aria-label="Other facilities"
          className="mt-2.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
        />
      </div>

      <div>
        <label
          htmlFor="land-description"
          className="block text-sm font-medium text-slate-700"
        >
          Land Description *
        </label>
        <textarea
          id="land-description"
          name="description"
          rows={3}
          value={formData.description}
          onChange={handleChange}
          placeholder="Describe previous crops, terrain, road connectivity, water source reliability, and lease terms..."
          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
          required
        />
      </div>

      {/* Land Photographs */}
      <div>
        <label
          htmlFor="land-images"
          className="block text-sm font-medium text-slate-700"
        >
          Land Photographs (JPG, JPEG, PNG, WEBP — max 5 photos, 5 MB each)
        </label>

        <div className="mt-2 space-y-3">
          <label
            htmlFor="land-images"
            className={`inline-flex items-center gap-2 rounded-xl border border-dashed border-emerald-300 bg-emerald-50/50 px-4 py-3 text-sm font-medium text-emerald-800 transition-colors ${
              totalPhotosCount >= MAX_IMAGES
                ? 'cursor-not-allowed opacity-50'
                : 'cursor-pointer hover:bg-emerald-50'
            }`}
          >
            <ImagePlus className="h-5 w-5 text-emerald-600" />
            <span>
              {totalPhotosCount >= MAX_IMAGES
                ? 'Maximum 5 photos selected'
                : `Upload Land Photos (${totalPhotosCount}/${MAX_IMAGES})`}
            </span>
            <input
              id="land-images"
              type="file"
              multiple
              disabled={totalPhotosCount >= MAX_IMAGES}
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handleFilesChange}
              className="hidden"
            />
          </label>

          {(retainedImages.length > 0 || newPreviews.length > 0) && (
            <div className="flex flex-wrap gap-3">
              {retainedImages.map((imgPath) => (
                <div key={imgPath} className="relative">
                  <img
                    src={resolveAssetUrl(imgPath)}
                    alt="Saved land"
                    className="h-24 w-28 rounded-xl border border-slate-200 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveRetained(imgPath)}
                    aria-label="Remove existing photo"
                    className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-rose-600 text-white shadow-sm hover:bg-rose-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}

              {newPreviews.map((url, idx) => (
                <div key={url} className="relative">
                  <img
                    src={url}
                    alt={`Selected land preview ${idx + 1}`}
                    className="h-24 w-28 rounded-xl border border-emerald-300 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveNewFile(idx)}
                    aria-label="Remove selected photo"
                    className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-rose-600 text-white shadow-sm hover:bg-rose-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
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

export default LandForm;
