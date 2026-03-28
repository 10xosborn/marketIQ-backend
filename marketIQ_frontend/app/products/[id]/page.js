'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { getProductById, deleteProduct } from '@/lib/productService';
import { getMovements } from '@/lib/inventoryService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { LoadingState } from '@/components/ui/Spinner';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { IoArrowBack, IoPencil, IoTrashOutline } from 'react-icons/io5';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  
  const [product, setProduct] = useState(null);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const prod = await getProductById(id);
        const mov = await getMovements({ productId: id, limit: 10 });
        
        setProduct(prod);
        // Dependent on standard return formats
        setMovements(mov?.movements || []);
      } catch (err) {
        setError(err.message || 'Failed to load product details');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteProduct(id);
      toast.success('Product removed successfully');
      router.push('/products');
      router.refresh();
    } catch (err) {
      toast.error(err.message || 'Failed to delete product');
    } finally {
      setIsDeleting(false);
      setIsDeleteDialogOpen(false);
    }
  };

  if (loading) return <LoadingState />;
  if (error) return <div className="p-8 max-w-7xl mx-auto"><ErrorMessage message={error} /></div>;
  if (!product) return <div className="p-8 text-center text-gray-500">Product not found.</div>;

  return (
    <ProtectedRoute>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link href="/products" className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors mb-4">
              <IoArrowBack className="mr-1" />
              Products
            </Link>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 flex items-center gap-3">
              {product.name}
              {!product.isActive && <Badge variant="danger">Inactive</Badge>}
            </h1>
            <p className="mt-1 text-sm text-gray-500">Category: {product.category || 'General'}</p>
          </div>
          
          <div className="mt-4 sm:mt-0 flex items-center gap-3">
            <Link href={`/products/${id}/edit`}>
              <Button variant="outline" className="flex items-center gap-2">
                <IoPencil className="w-4 h-4" />
                Edit Product
              </Button>
            </Link>
            <Button variant="danger" onClick={() => setIsDeleteDialogOpen(true)} className="flex items-center gap-2">
              <IoTrashOutline className="w-4 h-4" />
              Delete
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main info */}
          <div className="lg:col-span-2 space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Product Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  <div>
                    <span className="block text-sm font-medium text-gray-500 mb-1">Selling Price</span>
                    <span className="text-lg font-semibold text-green-600">GHS {product.sellingPrice?.toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="block text-sm font-medium text-gray-500 mb-1">Cost Price</span>
                    <span className="text-lg font-semibold text-gray-900">GHS {product.costPrice?.toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="block text-sm font-medium text-gray-500 mb-1">Profit Margin</span>
                    <Badge variant={product.markup > 20 ? 'success' : 'warning'}>{product.markup}%</Badge>
                  </div>
                  <div>
                    <span className="block text-sm font-medium text-gray-500 mb-1">Current Stock</span>
                    <span className={`text-lg font-semibold ${product.currentStock <= product.reorderLevel ? 'text-red-600' : 'text-gray-900'}`}>
                      {product.currentStock} {product.unit}s
                    </span>
                  </div>
                  <div>
                    <span className="block text-sm font-medium text-gray-500 mb-1">Reorder Level</span>
                    <span className="text-lg text-gray-900">{product.reorderLevel} {product.unit}s</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Inventory Activity</CardTitle>
              </CardHeader>
              <CardContent>
                {movements?.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead>
                        <tr>
                          <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                          <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                          <th className="px-3 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Qty</th>
                          <th className="px-3 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Remaining</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 bg-white">
                        {movements.map((mov) => (
                          <tr key={mov._id}>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                              {new Date(mov.createdAt || mov.date).toLocaleDateString()}
                            </td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm">
                              <Badge variant={mov.type === 'sale' ? 'primary' : mov.type === 'restock' ? 'success' : 'gray'}>
                                {mov.type}
                              </Badge>
                            </td>
                            <td className={`whitespace-nowrap px-3 py-4 text-sm text-right font-medium ${mov.quantity > 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {mov.quantity > 0 ? '+' : ''}{mov.quantity}
                            </td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-900 text-right">
                              {mov.newStock}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm text-center py-4">No recent movements.</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Supplier Info</CardTitle>
              </CardHeader>
              <CardContent>
                {product.supplier?.name ? (
                  <div className="space-y-4 text-sm">
                    <div>
                      <span className="block font-medium text-gray-500">Name</span>
                      <span className="text-gray-900">{product.supplier.name}</span>
                    </div>
                    <div>
                      <span className="block font-medium text-gray-500">Phone</span>
                      <span className="text-gray-900">{product.supplier.phone || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="block font-medium text-gray-500">Location</span>
                      <span className="text-gray-900">{product.supplier.location || 'N/A'}</span>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">No supplier info available.</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDelete}
        title="Delete Product"
        message={`Are you sure you want to delete "${product.name}"? This action cannot be undone.`}
        confirmText="Delete Product"
        isloading={isDeleting}
      />
    </ProtectedRoute>
  );
}
