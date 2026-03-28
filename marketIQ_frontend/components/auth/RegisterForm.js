'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { useForm } from '@/hooks/useForm';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';

export function RegisterForm() {
  const { register } = useAuth();

  const businessTypes = [
    { value: 'market_trader', label: 'Market Trader' },
    { value: 'shop_owner', label: 'Shop Owner' },
    { value: 'artisan', label: 'Artisan' },
    { value: 'street_vendor', label: 'Street Vendor' },
    { value: 'wholesaler', label: 'Wholesaler' },
    { value: 'other', label: 'Other' }
  ];

  const validate = (values) => {
    const errors = {};
    if (!values.name || values.name.length < 1) errors.name = 'Name is required';
    if (!values.phone || values.phone.length < 1) errors.phone = 'Phone number is required';
    if (!values.businessName || values.businessName.length < 1) errors.businessName = 'Business name is required';
    if (!values.businessType) errors.businessType = 'Please select a business type';
    return errors;
  };

  const {
    values,
    errors,
    handleChange,
    handleBlur,
    handleSubmit,
    isSubmitting
  } = useForm({
    name: 'Demo Trader',
    phone: '',
    businessName: 'Demo Business',
    businessType: 'market_trader',
  }, validate);

  const onSubmit = async (values) => {
    // Mimic onboarding flow using register func
    await register(values);
  };

  return (
    <form onSubmit={(e) => handleSubmit(e, onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Input
          label="Full Name"
          id="name"
          name="name"
          type="text"
          placeholder="e.g. Ama"
          value={values.name}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.name}
          required
        />
        <Input
          label="Phone Number"
          id="phone"
          name="phone"
          type="tel"
          placeholder="e.g. +233201234567"
          value={values.phone}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.phone}
          required
        />
        <Input
          label="Business Name"
          id="businessName"
          name="businessName"
          type="text"
          placeholder="Ama's Tomatoes"
          value={values.businessName}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.businessName}
          required
        />
        <Select
          label="Business Type"
          id="businessType"
          name="businessType"
          options={businessTypes}
          value={values.businessType}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.businessType}
          required
        />
      </div>

      <Button type="submit" className="w-full" isLoading={isSubmitting}>
        Create Demo Account
      </Button>
    </form>
  );
}
