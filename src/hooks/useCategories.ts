import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import * as categoryService from '@/services/categories';
import type { Category } from '@/types';

export function useCategories() {
  const { business } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchCategories = useCallback(async () => {
    if (!business?.id) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const data = await categoryService.getCategories(business.id);
      setCategories(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch categories'));
    } finally {
      setIsLoading(false);
    }
  }, [business?.id]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const createCategory = async (category: Partial<Category>) => {
    if (!business?.id) throw new Error('No business selected');
    
    const newCategory = await categoryService.createCategory({
      ...category,
      business_id: business.id,
    });
    
    setCategories((prev) => [...prev, newCategory]);
    return newCategory;
  };

  const updateCategory = async (categoryId: string, updates: Partial<Category>) => {
    const updated = await categoryService.updateCategory(categoryId, updates);
    setCategories((prev) =>
      prev.map((c) => (c.id === categoryId ? updated : c))
    );
    return updated;
  };

  const deleteCategory = async (categoryId: string) => {
    await categoryService.deleteCategory(categoryId);
    setCategories((prev) => prev.filter((c) => c.id !== categoryId));
  };

  return {
    categories,
    isLoading,
    error,
    refresh: fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
  };
}
