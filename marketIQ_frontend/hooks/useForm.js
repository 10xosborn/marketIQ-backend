'use client';

import { useState } from 'react';

export function useForm(initialValues = {}, validate = () => {}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const finalValue = type === 'checkbox' ? checked : value;
    setValues((prev) => ({ ...prev, [name]: finalValue }));
  };

  const handleBlur = (e) => {
    const validationErrors = validate(values);
    setErrors(validationErrors);
  };

  const handleSubmit = async (e, onSubmit) => {
    e.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      setIsSubmitting(true);
      try {
        await onSubmit(values);
      } catch (error) {
        // You could parse backend validation errors here if passed back
        console.error('Submit Error:', error);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const resetForm = () => {
    setValues(initialValues);
    setErrors({});
  };

  const setFieldValue = (name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  return {
    values,
    errors,
    handleChange,
    handleBlur,
    handleSubmit,
    resetForm,
    isSubmitting,
    setFieldValue,
    setErrors,
  };
}
