'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { getDashboard } from '@/lib/analyticsService';
import { Card, CardContent, CardTitle, CardHeader } from '@/components/ui/Card';
import { ChartSkeleton } from '@/components/ui/Skeleton';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { IoTrendingUp, IoBagHandleOutline, IoCashOutline, IoWarningOutline } from 'react-icons/io5';

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const metrics = await getDashboard('30d');
        setData(metrics);
      } catch (err) {
        setError(err.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="h-8 bg-gray-200 w-1/4 rounded animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(n => <div key={n} className="h-32 bg-gray-200 rounded-xl animate-pulse" />)}
      </div>
      <ChartSkeleton />
    </div>
  );

  if (error) return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <ErrorMessage title="Dashboard Error" message={error} />
    </div>
  );

  // Assuming data structure matches what generic dashboards typically emit
  // Default to zero if the structure varies slightly
  const metrics = data?.metrics || { revenue: 0, profit: 0, transactions: 0, lowStockItems: 0 };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          Welcome back, {user?.name.split(' ')[0]}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Here connects your MarketIQ business insights over the last 30 days.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <MetricCard 
          title="Total Revenue" 
          value={`GHS ${metrics.revenue?.toFixed(2) || '0.00'}`} 
          icon={IoCashOutline} 
          trend="+12% (mock)" 
        />
        <MetricCard 
          title="Net Profit" 
          value={`GHS ${metrics.profit?.toFixed(2) || '0.00'}`} 
          icon={IoTrendingUp} 
          trend="+8% (mock)" 
          trendPositive={true}
        />
        <MetricCard 
          title="Sales Completed" 
          value={metrics.transactions || 0} 
          icon={IoBagHandleOutline} 
        />
        <MetricCard 
          title="Low Stock Alerts" 
          value={metrics.lowStockItems || 0} 
          icon={IoWarningOutline} 
          trendPositive={false}
          className="text-orange-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card className="h-full min-h-[400px]">
            <CardHeader>
              <CardTitle>Sales Trend</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-center pt-10 pb-20">
              <p className="text-gray-400">Chart visualization goes here (Integrate Recharts)</p>
            </CardContent>
          </Card>
        </div>
        <div>
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Top Products</CardTitle>
            </CardHeader>
            <CardContent>
              {data?.topProducts?.length ? (
                <ul className="divide-y divide-gray-100">
                  {data.topProducts.map((p, i) => (
                    <li key={i} className="py-3 flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-900">{p.name || 'Product'}</span>
                      <span className="text-sm text-gray-500">{p.quantity} sold</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-500 py-4 text-center">No sufficient data for top products yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon: Icon, trend, trendPositive = true, className = 'text-primary-600' }) {
  return (
    <Card hover>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500 truncate">{title}</p>
            <p className="mt-1 text-2xl font-semibold text-gray-900">{value}</p>
          </div>
          <div className={`p-3 bg-gray-50 rounded-lg ${className}`}>
            <Icon className="w-6 h-6" />
          </div>
        </div>
        {trend && (
          <div className="mt-4">
            <span className={`text-sm ${trendPositive ? 'text-green-600' : 'text-red-600'}`}>
              {trend}
            </span>
            <span className="text-sm text-gray-500 ml-2">vs last month</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
