import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import * as supplierService from '@/services/suppliers';
import type { Supplier } from '@/types';

export function useSuppliers() {
  const { business } = useAuth();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchSuppliers = useCallback(async () => {
    if (!business?.id) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const data = await supplierService.getSuppliers(business.id);
      setSuppliers(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch suppliers'));
    } finally {
      setIsLoading(false);
    }
  }, [business?.id]);

  useEffect(() => {
    fetchSuppliers();
  }, [fetchSuppliers]);

  const createSupplier = async (supplier: Partial<Supplier>) => {
    if (!business?.id) throw new Error('No business selected');
    
    const newSupplier = await supplierService.createSupplier({
      ...supplier,
      business_id: business.id,
    });
    
    setSuppliers((prev) => [...prev, newSupplier]);
    return newSupplier;
  };

  const updateSupplier = async (supplierId: string, updates: Partial<Supplier>) => {
    const updated = await supplierService.updateSupplier(supplierId, updates);
    setSuppliers((prev) =>
      prev.map((s) => (s.id === supplierId ? updated : s))
    );
    return updated;
  };

  const deleteSupplier = async (supplierId: string) => {
    await supplierService.deleteSupplier(supplierId);
    setSuppliers((prev) => prev.filter((s) => s.id !== supplierId));
  };

  return {
    suppliers,
    isLoading,
    error,
    refresh: fetchSuppliers,
    createSupplier,
    updateSupplier,
    deleteSupplier,
  };
}
