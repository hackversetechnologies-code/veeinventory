import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import * as productService from '@/services/products';
import type { Product } from '@/types';

export function useProducts() {
  const { business } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchProducts = useCallback(async () => {
    if (!business?.id) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const data = await productService.getProducts(business.id);
      setProducts(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch products'));
    } finally {
      setIsLoading(false);
    }
  }, [business?.id]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const createProduct = async (product: Partial<Product>) => {
    if (!business?.id) throw new Error('No business selected');
    
    const newProduct = await productService.createProduct({
      ...product,
      business_id: business.id,
    });
    
    setProducts((prev) => [...prev, newProduct]);
    return newProduct;
  };

  const updateProduct = async (productId: string, updates: Partial<Product>) => {
    const updated = await productService.updateProduct(productId, updates);
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? updated : p))
    );
    return updated;
  };

  const deleteProduct = async (productId: string) => {
    await productService.deleteProduct(productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  };

  const adjustStock = async (
    productId: string,
    quantity: number,
    movementType: 'in' | 'out' | 'adjustment',
    notes?: string
  ) => {
    if (!business?.id) throw new Error('No business selected');
    
    await productService.adjustStock(
      productId,
      business.id,
      quantity,
      movementType,
      notes
    );
    
    await fetchProducts();
  };

  const searchProducts = async (searchTerm: string) => {
    if (!business?.id) return [];
    return productService.searchProducts(business.id, searchTerm);
  };

  return {
    products,
    isLoading,
    error,
    refresh: fetchProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    adjustStock,
    searchProducts,
  };
}
