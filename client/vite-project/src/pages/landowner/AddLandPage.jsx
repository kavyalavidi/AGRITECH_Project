import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import LandForm from '../../components/landowner/LandForm';
import { createLandRequest } from '../../services/landService';

/**
 * Page for landowners to publish a new agricultural land listing with photographs.
 */
function AddLandPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleCreateLand = async (formData) => {
    setSubmitting(true);
    setServerError('');

    try {
      await createLandRequest(formData);
      navigate('/landowner/lands', { replace: true });
    } catch (err) {
      setServerError(
        err.response?.data?.message ||
          'Failed to create land listing. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/landowner/lands"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Land Listings
      </Link>

      <div className="mt-6 rounded-2xl border border-emerald-100 bg-white p-6 sm:p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">
          Add Agricultural Land Listing
        </h1>
        <p className="mt-1 mb-6 text-sm text-slate-600">
          Provide location, acreage, soil &amp; water details, facilities, lease
          terms, and land photographs.
        </p>

        <LandForm
          submitLabel="Publish Land Listing"
          submitting={submitting}
          serverError={serverError}
          onSubmit={handleCreateLand}
          onCancel={() => navigate('/landowner/lands')}
        />
      </div>
    </div>
  );
}

export default AddLandPage;
