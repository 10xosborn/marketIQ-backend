'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from '@/hooks/useForm';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { TextArea } from '@/components/ui/TextArea';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { getAllProducts } from '@/lib/productService';
import toast from 'react-hot-toast';

export function SaleForm({ onSubmit, isSubmitting = false }) {
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await getAllProducts({ limit: 100, isActive: 'true' });
        // The backend `products` array comes back in res depending on standard formatting 
        // We know it returns paginated.
        setProducts(res.data || []);
      } catch (err) {
        toast.error('Failed to load products');
      } finally {
        setLoadingProducts(false);
      }
    }
    fetchProducts();
  }, []);

  const productOptions = products.map(p => ({
    value: p._id,
    label: `${p.name} (GHS ${p.sellingPrice} - ${p.currentStock} in stock)`
  }));

  const validate = (values) => {
    const errors = {};
    if (!values.productId) {
      errors.productId = 'Please select a product';
    } else {
      const selectedProduct = products.find(p => p._id === values.productId);
      if (selectedProduct && values.quantity > selectedProduct.currentStock) {
        errors.quantity = `Insufficient stock (Available: ${selectedProduct.currentStock})`;
      }
    }
    
    if (!values.quantity || values.quantity < 1) {
      errors.quantity = errors.quantity || 'Quantity must be > 0';
    }
    return errors;
  };

  const {
    values,
    errors,
    handleChange,
    handleBlur,
    handleSubmit,
    setFieldValue,
  } = useForm({
    productId: '',
    quantity: 1,
    unitSellingPrice: '', // Optional override
    notes: '',
  }, validate);

  // Auto-fill price when product changes
  useEffect(() => {
    if (values.productId) {
      const selectedProduct = products.find(p => p._id === values.productId);
      if (selectedProduct) {
        setFieldValue('unitSellingPrice', selectedProduct.sellingPrice);
      }
    }
  }, [values.productId, products]); // eslint-disable-line

  const handleFormSubmit = async (formData) => {
    const payload = {
      productId: formData.productId,
      quantity: parseInt(formData.quantity, 10),
      notes: formData.notes,
    };
    
    // Only include override if it was explicitly typed/changed
    if (formData.unitSellingPrice) {
      payload.unitSellingPrice = parseFloat(formData.unitSellingPrice);
    }
    
    await onSubmit(payload);
  };

  return (
    <Card>
      <CardContent className="p-6">
        <form onSubmit={(e) => handleSubmit(e, handleFormSubmit)} className="space-y-6">
          <Select
            label="Product"
            name="productId"
            options={productOptions}
            value={values.productId}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.productId}
            required
            disabled={loadingProducts}
          />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Quantity Sold"
              name="quantity"
              type="number"
              min="1"
              value={values.quantity}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.quantity}
              required
            />
            <Input
              label="Actual Selling Price (GHS) per unit"
              name="unitSellingPrice"
              type="number"
              step="0.01"
              min="0"
              value={values.unitSellingPrice}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.unitSellingPrice}
              placeholder="Leave blank to use default"
            />
          </div>
          
          <TextArea
            label="Notes (Optional)"
            name="notes"
            rows={2}
            value={values.notes}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.notes}
            placeholder="e.g. Sold to Auntie Mary"
          />

          <div className="pt-4 flex justify-end">
            <Button type="submit" isLoading={isSubmitting}>
              Record Sale
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
