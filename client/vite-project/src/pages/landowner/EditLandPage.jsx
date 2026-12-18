import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';
import LandForm from '../../components/landowner/LandForm';
import {
  getLandownerLandByIdRequest,
  updateLandRequest,
} from '../../services/landService';

/**
 * Page for landowners to update an existing land listing owned by them.
 */
function EditLandPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [land, setLand] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    let active = true;

    getLandownerLandByIdRequest(id)
      .then((data) => {
        if (active) {
          setLand(data.land);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setLoadError(
            err.response?.data?.message || 'Unable to load land listing details.'
          );
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleUpdateLand = async (formData) => {
    setSubmitting(true);
    setServerError('');

    try {
      await updateLandRequest(id, formData);
      navigate('/landowner/lands', { replace: true });
    } catch (err) {
      setServerError(
        err.response?.data?.message || 'Failed to update land listing.'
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
          <span>Loading land listing...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/landowner/lands"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Land Listings
      </Link>

      {loadError ? (
        <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{loadError}</span>
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-emerald-100 bg-white p-6 sm:p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">
            Edit Land Listing
          </h1>
          <p className="mt-1 mb-6 text-sm text-slate-600">
            Update plot details, availability status, lease pricing, or manage
            uploaded photographs.
          </p>

          <LandForm
            initialData={land}
            submitLabel="Update Land Listing"
            submitting={submitting}
            serverError={serverError}
            onSubmit={handleUpdateLand}
            onCancel={() => navigate('/landowner/lands')}
          />
        </div>
      )}
    </div>
  );
}

export default EditLandPage;
