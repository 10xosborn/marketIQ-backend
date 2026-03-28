'use client';

import React from 'react';
import { Modal } from './Modal';
import { Button } from './Button';

export function ConfirmDialog({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title = "Are you sure?", 
  message = "This action cannot be undone.",
  confirmText = "Confirm",
  cancelText = "Cancel",
  isDestructive = true,
  isloading = false
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="mt-2 text-gray-600">
        <p>{message}</p>
      </div>
      
      <div className="mt-6 flex justify-end space-x-3">
        <Button 
          variant="outline" 
          onClick={onClose} 
          disabled={isloading}
        >
          {cancelText}
        </Button>
        <Button 
          variant={isDestructive ? 'danger' : 'primary'} 
          onClick={onConfirm}
          isLoading={isloading}
        >
          {confirmText}
        </Button>
      </div>
    </Modal>
  );
}
