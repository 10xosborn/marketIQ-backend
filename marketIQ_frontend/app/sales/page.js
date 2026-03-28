'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { getAllSales, getDailySummary } from '@/lib/saleService';
import { SaleForm } from '@/components/sales/SaleForm';
import { recordSale } from '@/lib/saleService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingState } from '@/components/ui/Spinner';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function SalesPage() {
  const [salesData, setSalesData] = useState({ sales: [], pagination: {} });
  const [summary, setSummary] = useState(null);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [page, setPage] = useState(1);

  const fetchSalesAndSummary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [salesRes, summaryRes] = await Promise.all([
        getAllSales({ page, limit: 10, sortBy: 'createdAt', sortOrder: 'desc' }),
        getDailySummary() // Defaults to today
      ]);
      // API returns { data: [...sales], meta: { pagination } }
      setSalesData({
        sales: salesRes.data || [],
        pagination: salesRes.meta?.pagination || {},
      });
      setSummary(summaryRes);
    } catch (err) {
      setError(err.message || 'Failed to fetch sales data');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchSalesAndSummary();
  }, [fetchSalesAndSummary]);

  const handleRecordSale = async (data) => {
    try {
      await recordSale(data);
      toast.success('Sale recorded successfully');
      // Refresh the list
      await fetchSalesAndSummary();
    } catch (err) {
      toast.error(err.message || 'Failed to record sale');
      throw err;
    }
  };

  return (
    <ProtectedRoute>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Sales Register</h1>
          <p className="mt-2 text-sm text-gray-500">Record new sales and track your daily performance.</p>
        </div>

        {/* Daily Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-primary-500 to-primary-600 border-none text-white">
            <CardContent className="p-6">
              <p className="text-primary-100 text-sm font-medium mb-1">Today's Revenue</p>
              <h2 className="text-3xl font-bold tracking-tight">GHS {summary?.summary?.totalRevenue?.toFixed(2) || '0.00'}</h2>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 border-none text-white">
            <CardContent className="p-6">
              <p className="text-emerald-100 text-sm font-medium mb-1">Today's Profit</p>
              <h2 className="text-3xl font-bold tracking-tight">GHS {summary?.summary?.totalProfit?.toFixed(2) || '0.00'}</h2>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 border-none text-white">
            <CardContent className="p-6">
              <p className="text-purple-100 text-sm font-medium mb-1">Items Sold Today</p>
              <h2 className="text-3xl font-bold tracking-tight">{summary?.summary?.totalItemsSold || 0}</h2>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Record New Sale</h2>
            <SaleForm onSubmit={handleRecordSale} />
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Transactions</h2>
            
            {error ? (
              <ErrorMessage message={error} onRetry={fetchSalesAndSummary} />
            ) : loading ? (
              <LoadingState message="Loading sales..." />
            ) : salesData?.sales?.length > 0 ? (
              <Card>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Qty</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Revenue</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Profit</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {salesData.sales.map((sale) => (
                        <tr key={sale._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {format(new Date(sale.saleDate), 'MMM d, h:mm a')}
                          </td>
                          <td className="px-6 py-4 text-sm font-medium text-gray-900 max-w-[200px] truncate">
                            {sale.productId?.name || 'Unknown Product'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {sale.quantity}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600 text-right">
                            GHS {sale.totalRevenue?.toFixed(2)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 text-right">
                            {sale.profit > 0 ? (
                              <Badge variant="success">+{sale.profit?.toFixed(2)}</Badge>
                            ) : (
                              <Badge variant="gray">{sale.profit?.toFixed(2)}</Badge>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                <Pagination 
                  page={page}
                  totalPages={salesData.pagination?.totalPages || 1}
                  onNext={() => setPage(p => p + 1)}
                  onPrev={() => setPage(p => p - 1)}
                />
              </Card>
            ) : (
              <EmptyState title="No transactions yet" description="Record your first sale to see it appear here." />
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
