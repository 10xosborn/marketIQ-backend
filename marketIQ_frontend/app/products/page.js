'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { getAllProducts, deleteProduct } from '@/lib/productService';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { ProductCard } from '@/components/products/ProductCard';
import { SearchBar } from '@/components/ui/SearchBar';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState } from '@/components/ui/EmptyState';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { IoAddOutline } from 'react-icons/io5';
import toast from 'react-hot-toast';

export default function ProductsPage() {
  const [data, setData] = useState({ products: [], pagination: {} });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Search & Filter State
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAllProducts({
        search,
        page,
        limit: 12,
        sortBy,
        sortOrder,
        isActive: 'true'
      });
      // API returns { data: [...products], meta: { pagination } }
      setData({
        products: res.data || [],
        pagination: res.meta?.pagination || {},
      });
    } catch (err) {
      setError(err.message || 'Failed to fetch products');
    } finally {
      setLoading(false);
    }
  }, [search, page, sortBy, sortOrder]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return (
    <ProtectedRoute>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="sm:flex sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">Inventory & Products</h1>
            <p className="mt-2 text-sm text-gray-500">Manage your store items, prices, and stock levels.</p>
          </div>
          <div className="mt-4 sm:ml-16 sm:mt-0 sm:flex-none">
            <Link href="/products/new">
              <Button className="flex items-center gap-2">
                <IoAddOutline className="w-5 h-5" />
                Add Product
              </Button>
            </Link>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 flex flex-col sm:flex-row gap-4">
          <SearchBar 
            onSearch={setSearch} 
            placeholder="Search products by name..."
            className="flex-1"
          />
          <div className="w-full sm:w-64">
            <Select
              options={[
                { value: 'createdAt-desc', label: 'Newest First' },
                { value: 'name-asc', label: 'Name (A-Z)' },
                { value: 'currentStock-asc', label: 'Stock (Low to High)' },
                { value: 'currentStock-desc', label: 'Stock (High to Low)' },
              ]}
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [newSortBy, newSortOrder] = e.target.value.split('-');
                setSortBy(newSortBy);
                setSortOrder(newSortOrder);
                setPage(1);
              }}
            />
          </div>
        </div>

        {error ? (
          <ErrorMessage message={error} onRetry={fetchProducts} />
        ) : loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6].map(n => <CardSkeleton key={n} />)}
          </div>
        ) : data?.products?.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {data.products.map(product => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
            
            <Pagination 
              page={page}
              totalPages={data.pagination?.totalPages || 1}
              onNext={() => setPage(p => p + 1)}
              onPrev={() => setPage(p => p - 1)}
            />
          </>
        ) : (
          <EmptyState 
            title={search ? "No matches found" : "Your inventory is empty"}
            description={search ? "Try adjusting your search terms." : "Start adding the products you sell to track your sales and profits."}
            action={
              <Link href="/products/new">
                <Button variant="outline">Add First Product</Button>
              </Link>
            }
          />
        )}
      </div>
    </ProtectedRoute>
  );
}
