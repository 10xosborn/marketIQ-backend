'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { ProductForm } from '@/components/products/ProductForm';
import { createProduct } from '@/lib/productService';
import toast from 'react-hot-toast';
import { IoArrowBack } from 'react-icons/io5';

export default function NewProductPage() {
  const router = useRouter();

  const handleCreate = async (data) => {
    try {
      await createProduct(data);
      toast.success('Product created successfully');
      router.push('/products');
      router.refresh();
    } catch (error) {
      toast.error(error.message || 'Failed to create product');
      throw error;
    }
  };

  return (
    <ProtectedRoute>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link href="/products" className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors mb-4">
            <IoArrowBack className="mr-1" />
            Back to Products
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Add New Product</h1>
          <p className="mt-1 text-sm text-gray-500">Fill in the details for the new product to add it to your inventory.</p>
        </div>

        <ProductForm onSubmit={handleCreate} />
      </div>
    </ProtectedRoute>
  );
}
