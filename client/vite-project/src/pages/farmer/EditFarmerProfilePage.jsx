import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Save,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  createFarmerProfileRequest,
  getFarmerProfileRequest,
  updateFarmerProfileRequest,
} from '../../services/farmerService';
import {
  IRRIGATION_TYPES,
  LAND_AREA_UNITS,
  SOIL_TYPES,
} from '../../utils/farmerConstants';

/**
 * Handles creating (if none exists) or updating the farmer's farm profile.
 */
function EditFarmerProfilePage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [isEditMode, setIsEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    farmName: '',
    farmerName: user?.name || '',
    address: '',
    village: '',
    mandal: '',
    district: '',
    state: '',
    pincode: '',
    totalLandArea: '',
    landAreaUnit: 'acres',
    soilType: SOIL_TYPES[0],
    irrigationType: IRRIGATION_TYPES[0],
    primaryCrops: '',
    farmingExperience: '0',
  });

  useEffect(() => {
    let active = true;

    getFarmerProfileRequest()
      .then((data) => {
        if (!active) return;
        const p = data.profile;
        setIsEditMode(true);
        setFormData({
          farmName: p.farmName || '',
          farmerName: p.farmerName || user?.name || '',
          address: p.address || '',
          village: p.village || '',
          mandal: p.mandal || '',
          district: p.district || '',
          state: p.state || '',
          pincode: p.pincode || '',
          totalLandArea: p.totalLandArea ?? '',
          landAreaUnit: p.landAreaUnit || 'acres',
          soilType: p.soilType || SOIL_TYPES[0],
          irrigationType: p.irrigationType || IRRIGATION_TYPES[0],
          primaryCrops: Array.isArray(p.primaryCrops)
            ? p.primaryCrops.join(', ')
            : '',
          farmingExperience:
            p.farmingExperience !== undefined ? String(p.farmingExperience) : '0',
        });
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        if (err.response?.status === 404) {
          setIsEditMode(false);
        } else {
          setError(
            err.response?.data?.message || 'Unable to load farm profile.'
          );
        }
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.name]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
    if (success) setSuccess('');
  };

  const validate = () => {
    if (!formData.farmName.trim() || formData.farmName.trim().length < 2) {
      return 'Farm name is required (at least 2 characters).';
    }
    if (!formData.farmerName.trim() || formData.farmerName.trim().length < 2) {
      return 'Farmer name is required.';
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
    if (
      formData.pincode.trim() &&
      !/^\d{6}$/.test(formData.pincode.trim())
    ) {
      return 'Pincode must be a 6-digit number.';
    }
    const landArea = Number(formData.totalLandArea);
    if (!Number.isFinite(landArea) || landArea <= 0) {
      return 'Total land area must be greater than 0.';
    }
    const exp = Number(formData.farmingExperience);
    if (formData.farmingExperience !== '' && (!Number.isFinite(exp) || exp < 0)) {
      return 'Farming experience cannot be negative.';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErr = validate();
    if (validationErr) {
      setError(validationErr);
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccess('');

    const payload = {
      ...formData,
      farmName: formData.farmName.trim(),
      farmerName: formData.farmerName.trim(),
      address: formData.address.trim(),
      village: formData.village.trim(),
      mandal: formData.mandal.trim(),
      district: formData.district.trim(),
      state: formData.state.trim(),
      pincode: formData.pincode.trim(),
      totalLandArea: Number(formData.totalLandArea),
      farmingExperience:
        formData.farmingExperience === ''
          ? 0
          : Number(formData.farmingExperience),
    };

    try {
      const response = isEditMode
        ? await updateFarmerProfileRequest(payload)
        : await createFarmerProfileRequest(payload);

      setIsEditMode(true);
      setSuccess(response.message || 'Farm profile saved successfully.');
      setTimeout(() => {
        navigate('/farmer/profile');
      }, 900);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to save farmer profile.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Loading profile form...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/farmer/profile"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Profile
      </Link>

      <div className="mt-6 rounded-2xl border border-emerald-100 bg-white p-6 sm:p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">
          {isEditMode ? 'Edit Farm Profile' : 'Create Farm Profile'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Provide accurate details about your farm, location, soil, and crops.
        </p>

        {error && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
            <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="farmName"
                className="block text-sm font-medium text-slate-700"
              >
                Farm Name *
              </label>
              <input
                id="farmName"
                name="farmName"
                type="text"
                value={formData.farmName}
                onChange={handleChange}
                placeholder="e.g., Green Valley Farm"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                required
              />
            </div>

            <div>
              <label
                htmlFor="farmerName"
                className="block text-sm font-medium text-slate-700"
              >
                Farmer Full Name *
              </label>
              <input
                id="farmerName"
                name="farmerName"
                type="text"
                value={formData.farmerName}
                onChange={handleChange}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="address"
                className="block text-sm font-medium text-slate-700"
              >
                Street / Landmark Address
              </label>
              <input
                id="address"
                name="address"
                type="text"
                value={formData.address}
                onChange={handleChange}
                placeholder="Optional street or survey number"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
              />
            </div>

            <div>
              <label
                htmlFor="village"
                className="block text-sm font-medium text-slate-700"
              >
                Village *
              </label>
              <input
                id="village"
                name="village"
                type="text"
                value={formData.village}
                onChange={handleChange}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                required
              />
            </div>

            <div>
              <label
                htmlFor="mandal"
                className="block text-sm font-medium text-slate-700"
              >
                Mandal / Taluk
              </label>
              <input
                id="mandal"
                name="mandal"
                type="text"
                value={formData.mandal}
                onChange={handleChange}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
              />
            </div>

            <div>
              <label
                htmlFor="district"
                className="block text-sm font-medium text-slate-700"
              >
                District *
              </label>
              <input
                id="district"
                name="district"
                type="text"
                value={formData.district}
                onChange={handleChange}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                required
              />
            </div>

            <div>
              <label
                htmlFor="state"
                className="block text-sm font-medium text-slate-700"
              >
                State *
              </label>
              <input
                id="state"
                name="state"
                type="text"
                value={formData.state}
                onChange={handleChange}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                required
              />
            </div>

            <div>
              <label
                htmlFor="pincode"
                className="block text-sm font-medium text-slate-700"
              >
                Pincode
              </label>
              <input
                id="pincode"
                name="pincode"
                type="text"
                maxLength={6}
                value={formData.pincode}
                onChange={handleChange}
                placeholder="6-digit pincode"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
              />
            </div>

            <div>
              <label
                htmlFor="totalLandArea"
                className="block text-sm font-medium text-slate-700"
              >
                Total Land Area *
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  id="totalLandArea"
                  name="totalLandArea"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={formData.totalLandArea}
                  onChange={handleChange}
                  placeholder="e.g., 5.5"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  required
                />
                <select
                  name="landAreaUnit"
                  aria-label="Land area unit"
                  value={formData.landAreaUnit}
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
                htmlFor="soilType"
                className="block text-sm font-medium text-slate-700"
              >
                Soil Type *
              </label>
              <select
                id="soilType"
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
                htmlFor="irrigationType"
                className="block text-sm font-medium text-slate-700"
              >
                Irrigation Type *
              </label>
              <select
                id="irrigationType"
                name="irrigationType"
                value={formData.irrigationType}
                onChange={handleChange}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
              >
                {IRRIGATION_TYPES.map((irr) => (
                  <option key={irr} value={irr}>
                    {irr}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="farmingExperience"
                className="block text-sm font-medium text-slate-700"
              >
                Farming Experience (Years)
              </label>
              <input
                id="farmingExperience"
                name="farmingExperience"
                type="number"
                min="0"
                max="100"
                value={formData.farmingExperience}
                onChange={handleChange}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="primaryCrops"
                className="block text-sm font-medium text-slate-700"
              >
                Primary Crops (comma-separated)
              </label>
              <input
                id="primaryCrops"
                name="primaryCrops"
                type="text"
                value={formData.primaryCrops}
                onChange={handleChange}
                placeholder="e.g., Paddy, Cotton, Tomatoes, Turmeric"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60 transition-colors"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {isEditMode ? 'Update Profile' : 'Create Profile'}
            </button>
            <Link
              to="/farmer/profile"
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditFarmerProfilePage;
