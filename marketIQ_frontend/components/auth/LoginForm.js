'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { useForm } from '@/hooks/useForm';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export function LoginForm() {
  const { login } = useAuth();

  const validate = (values) => {
    const errors = {};
    if (!values.phone) errors.phone = 'Phone number is required';
    if (!values.name) errors.name = 'Demo name is required for login';
    return errors;
  };

  const {
    values,
    errors,
    handleChange,
    handleBlur,
    handleSubmit,
    isSubmitting
  } = useForm({ phone: '', name: 'Demo Trader', businessName: 'Demo Store' }, validate);

  const onSubmit = async (values) => {
    // In our simplified logic, login uses the onboard route just to mimic the flow 
    // without requiring deep changes into the auth structure setup by DUMMY_USER injection
    const loginPayload = {
      phone: values.phone,
      name: values.name,
      businessName: values.businessName,
      businessType: 'market_trader',
    };
    await login(loginPayload);
  };

  return (
    <form onSubmit={(e) => handleSubmit(e, onSubmit)} className="space-y-6">
      <div className="rounded-md bg-blue-50 p-4 mb-6 text-sm text-blue-700">
        <p className="font-semibold">Demo Notice:</p>
        <p>MarketIQ is currently in demo mode. Any phone number will log you into the demo workspace and inherit Demo Trader data.</p>
      </div>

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
        label="Your Name"
        id="name"
        name="name"
        type="text"
        placeholder="Demo Trader"
        value={values.name}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errors.name}
        required
      />

      <Button type="submit" className="w-full" isLoading={isSubmitting}>
        Log in to Dashboard
      </Button>
    </form>
  );
}
