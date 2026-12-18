import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ProductForm from '../../components/farmer/ProductForm';
import { createProductRequest } from '../../services/productService';

/**
 * Page for farmers to create a new agricultural product with photo upload.
 */
function AddProductPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleCreateProduct = async (formData) => {
    setSubmitting(true);
    setServerError('');

    try {
      await createProductRequest(formData);
      navigate('/farmer/products', { replace: true });
    } catch (err) {
      setServerError(
        err.response?.data?.message || 'Failed to add product. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/farmer/products"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Products
      </Link>

      <div className="mt-6 rounded-2xl border border-emerald-100 bg-white p-6 sm:p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">
          Add Agricultural Product
        </h1>
        <p className="mt-1 mb-6 text-sm text-slate-600">
          Enter your crop details, pricing, stock quantity, and product photo.
        </p>

        <ProductForm
          submitLabel="Add Product"
          submitting={submitting}
          serverError={serverError}
          onSubmit={handleCreateProduct}
          onCancel={() => navigate('/farmer/products')}
        />
      </div>
    </div>
  );
}

export default AddProductPage;
