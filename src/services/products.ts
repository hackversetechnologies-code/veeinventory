import { supabase } from '@/lib/supabase';
import type { Product, StockMovement } from '@/types';

export async function getProducts(businessId: string): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      category:categories(*),
      supplier:suppliers(*)
    `)
    .eq('business_id', businessId)
    .order('name');

  if (error) throw error;
  return (data as unknown as Product[]) || [];
}

export async function getProductById(productId: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      category:categories(*),
      supplier:suppliers(*)
    `)
    .eq('id', productId)
    .single();

  if (error) throw error;
  return data as unknown as Product;
}

export async function createProduct(product: Partial<Product>): Promise<Product> {
  const { data, error } = await supabase
    .from('products')
    .insert(product as Record<string, unknown>)
    .select()
    .single();

  if (error) throw error;
  return data as unknown as Product;
}

export async function updateProduct(productId: string, updates: Partial<Product>): Promise<Product> {
  const { data, error } = await supabase
    .from('products')
    .update(updates as Record<string, unknown>)
    .eq('id', productId)
    .select()
    .single();

  if (error) throw error;
  return data as unknown as Product;
}

export async function deleteProduct(productId: string): Promise<void> {
  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', productId);

  if (error) throw error;
}

export async function adjustStock(
  productId: string,
  businessId: string,
  quantity: number,
  movementType: 'in' | 'out' | 'adjustment',
  notes?: string
): Promise<void> {
  // Get current stock
  const { data: product, error: productError } = await supabase
    .from('products')
    .select('current_stock')
    .eq('id', productId)
    .single();

  if (productError) throw productError;

  const productData = product as unknown as { current_stock: number };
  const previousStock = productData.current_stock;
  let newStock: number;

  if (movementType === 'in') {
    newStock = previousStock + quantity;
  } else if (movementType === 'out') {
    newStock = previousStock - quantity;
  } else {
    newStock = quantity;
  }

  // Create stock movement record
  const { error: movementError } = await supabase
    .from('stock_movements')
    .insert({
      product_id: productId,
      business_id: businessId,
      movement_type: movementType,
      quantity: movementType === 'out' ? -quantity : quantity,
      previous_stock: previousStock,
      new_stock: newStock,
      notes,
    } as Record<string, unknown>);

  if (movementError) throw movementError;

  // Update product stock
  const { error: updateError } = await supabase
    .from('products')
    .update({ current_stock: newStock } as Record<string, unknown>)
    .eq('id', productId);

  if (updateError) throw updateError;
}

export async function getStockMovements(
  businessId: string,
  productId?: string,
  limit: number = 50
): Promise<StockMovement[]> {
  let query = supabase
    .from('stock_movements')
    .select(`
      *,
      product:products(*),
      user:profiles(*)
    `)
    .eq('business_id', businessId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (productId) {
    query = query.eq('product_id', productId);
  }

  const { data, error } = await query;

  if (error) throw error;
  return (data as unknown as StockMovement[]) || [];
}

export async function searchProducts(
  businessId: string,
  searchTerm: string
): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      category:categories(*),
      supplier:suppliers(*)
    `)
    .eq('business_id', businessId)
    .or(`name.ilike.%${searchTerm}%,sku.ilike.%${searchTerm}%,barcode.ilike.%${searchTerm}%`)
    .order('name');

  if (error) throw error;
  return (data as unknown as Product[]) || [];
}
