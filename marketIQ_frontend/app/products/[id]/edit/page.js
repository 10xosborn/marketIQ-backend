'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { ProductForm } from '@/components/products/ProductForm';
import { getProductById, updateProduct } from '@/lib/productService';
import { LoadingState } from '@/components/ui/Spinner';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import toast from 'react-hot-toast';
import { IoArrowBack } from 'react-icons/io5';

export default function EditProductPage() {
  const { id } = useParams();
  const router = useRouter();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadData() {
      try {
        const prod = await getProductById(id);
        setProduct(prod);
      } catch (err) {
        setError(err.message || 'Failed to load product');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  const handleUpdate = async (data) => {
    try {
      await updateProduct(id, data);
      toast.success('Product updated successfully');
      router.push(`/products/${id}`);
      router.refresh();
    } catch (error) {
      toast.error(error.message || 'Failed to update product');
      throw error;
    }
  };

  if (loading) return <LoadingState />;
  if (error) return <div className="p-8"><ErrorMessage message={error} /></div>;

  return (
    <ProtectedRoute>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link href={`/products/${id}`} className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors mb-4">
            <IoArrowBack className="mr-1" />
            Back to details
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Edit Product</h1>
          <p className="mt-1 text-sm text-gray-500">Modify the details for {product.name}</p>
        </div>

        <ProductForm initialData={product} onSubmit={handleUpdate} />
      </div>
    </ProtectedRoute>
  );
}
