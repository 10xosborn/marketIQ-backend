'use client';

import React from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { IoPricetagOutline, IoArchiveOutline } from 'react-icons/io5';

export function ProductCard({ product }) {
  const getStockStatus = (stock, reorderLevel) => {
    if (stock <= 0) return { variant: 'danger', label: 'Out of Stock' };
    if (stock <= reorderLevel) return { variant: 'warning', label: 'Low Stock' };
    return { variant: 'success', label: 'In Stock' };
  };

  const stockStatus = getStockStatus(product.currentStock, product.reorderLevel);

  return (
    <Card hover className="h-full flex flex-col">
      <CardContent className="flex-1 p-5">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
            {product.name}
          </h3>
          <Badge variant={stockStatus.variant}>{stockStatus.label}</Badge>
        </div>
        
        <div className="space-y-3 mb-4 flex-1">
          <div className="flex items-center text-gray-600 text-sm">
            <IoArchiveOutline className="mr-2 text-gray-400" />
            <span className="font-medium text-gray-900 mr-1">{product.currentStock}</span>
            {product.unit} available
          </div>
          
          <div className="flex items-center text-gray-600 text-sm">
            <IoPricetagOutline className="mr-2 text-gray-400" />
            Cost: GHS {product.costPrice?.toFixed(2)} | Sell: <span className="text-green-600 font-medium ml-1">GHS {product.sellingPrice?.toFixed(2)}</span>
          </div>
        </div>
        
        <div className="mt-auto pt-4 border-t border-gray-100 flex justify-between items-center">
          <div className="text-xs text-gray-500">
            Margin: {product.markup}%
          </div>
          <Link 
            href={`/products/${product._id}`}
            className="text-sm font-medium text-primary-600 hover:text-primary-700"
          >
            Manage &rarr;
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
