import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';
import ProductForm from '../../components/farmer/ProductForm';
import {
  getProductByIdRequest,
  updateProductRequest,
} from '../../services/productService';

/**
 * Page for farmers to update an existing product owned by them.
 */
function EditProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    let active = true;

    getProductByIdRequest(id)
      .then((data) => {
        if (active) {
          setProduct(data.product);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setLoadError(
            err.response?.data?.message || 'Unable to load product details.'
          );
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleUpdateProduct = async (formData) => {
    setSubmitting(true);
    setServerError('');

    try {
      await updateProductRequest(id, formData);
      navigate('/farmer/products', { replace: true });
    } catch (err) {
      setServerError(
        err.response?.data?.message || 'Failed to update product.'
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
          <span>Loading product details...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/farmer/products"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Products
      </Link>

      {loadError ? (
        <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{loadError}</span>
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-emerald-100 bg-white p-6 sm:p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">Edit Product</h1>
          <p className="mt-1 mb-6 text-sm text-slate-600">
            Update pricing, stock quantity, status, or upload a new photograph.
          </p>

          <ProductForm
            initialData={product}
            submitLabel="Update Product"
            submitting={submitting}
            serverError={serverError}
            onSubmit={handleUpdateProduct}
            onCancel={() => navigate('/farmer/products')}
          />
        </div>
      )}
    </div>
  );
}

export default EditProductPage;
