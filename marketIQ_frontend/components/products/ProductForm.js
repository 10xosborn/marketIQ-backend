'use client';

import React from 'react';
import { useForm } from '@/hooks/useForm';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';

export function ProductForm({ initialData = {}, onSubmit, isSubmitting = false }) {
  const units = [
    { value: 'pieces', label: 'Pieces' },
    { value: 'kg', label: 'Kilograms (kg)' },
    { value: 'grams', label: 'Grams (g)' },
    { value: 'litres', label: 'Litres (L)' },
    { value: 'ml', label: 'Millilitres (ml)' },
    { value: 'bags', label: 'Bags' },
    { value: 'boxes', label: 'Boxes' },
    { value: 'crates', label: 'Crates' },
    { value: 'bundles', label: 'Bundles' },
    { value: 'yards', label: 'Yards' },
    { value: 'dozen', label: 'Dozen' },
    { value: 'other', label: 'Other' }
  ];

  const validate = (values) => {
    const errors = {};
    if (!values.name) errors.name = 'Required';
    if (!values.unit) errors.unit = 'Required';
    if (values.costPrice < 0 || values.costPrice === '') errors.costPrice = 'Invalid cost value';
    if (values.sellingPrice < 0 || values.sellingPrice === '') errors.sellingPrice = 'Invalid selling price';
    return errors;
  };

  const defaultData = {
    name: '',
    category: 'general',
    unit: 'pieces',
    costPrice: 0,
    sellingPrice: 0,
    currentStock: 0,
    reorderLevel: 10,
    ...initialData
  };

  const {
    values,
    errors,
    handleChange,
    handleBlur,
    handleSubmit,
  } = useForm(defaultData, validate);

  const handleFormSubmit = async (formData) => {
    const payload = {
      ...formData,
      costPrice: parseFloat(formData.costPrice),
      sellingPrice: parseFloat(formData.sellingPrice),
      currentStock: parseInt(formData.currentStock, 10),
      reorderLevel: parseInt(formData.reorderLevel, 10),
    };
    await onSubmit(payload);
  };

  return (
    <Card>
      <CardContent className="p-6">
        <form onSubmit={(e) => handleSubmit(e, handleFormSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Product Name"
              name="name"
              placeholder="e.g. Pepsodent Toothpaste large size"
              value={values.name}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.name}
              required
            />
            
            <Input
              label="Category"
              name="category"
              placeholder="e.g. Toiletries"
              value={values.category}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.category}
            />

            <Select
              label="Unit of Measurement"
              name="unit"
              options={units}
              value={values.unit}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.unit}
              required
            />
            
            <Input
              label="Current Stock"
              name="currentStock"
              type="number"
              min="0"
              value={values.currentStock}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.currentStock}
              required
              disabled={!!initialData._id} // Disable editing stock directly if updating (use inventory API)
            />

            <Input
              label="Cost Price (GHS)"
              name="costPrice"
              type="number"
              step="0.01"
              min="0"
              value={values.costPrice}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.costPrice}
              required
            />

            <Input
              label="Selling Price (GHS)"
              name="sellingPrice"
              type="number"
              step="0.01"
              min="0"
              value={values.sellingPrice}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.sellingPrice}
              required
            />
            
            <Input
              label="Low Stock Alert Level"
              name="reorderLevel"
              type="number"
              min="0"
              value={values.reorderLevel}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.reorderLevel}
            />
          </div>
          
          <div className="pt-4 flex justify-end">
            <Button type="submit" isLoading={isSubmitting}>
              {initialData._id ? 'Update Product' : 'Add Product'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
