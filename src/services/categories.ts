import { supabase } from '@/lib/supabase';
import type { Category } from '@/types';

export async function getCategories(businessId: string): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('business_id', businessId)
    .order('name');

  if (error) throw error;
  return (data as unknown as Category[]) || [];
}

export async function getCategoryById(categoryId: string): Promise<Category | null> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('id', categoryId)
    .single();

  if (error) throw error;
  return data as unknown as Category;
}

export async function createCategory(category: Partial<Category>): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .insert(category as Record<string, unknown>)
    .select()
    .single();

  if (error) throw error;
  return data as unknown as Category;
}

export async function updateCategory(categoryId: string, updates: Partial<Category>): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .update(updates as Record<string, unknown>)
    .eq('id', categoryId)
    .select()
    .single();

  if (error) throw error;
  return data as unknown as Category;
}

export async function deleteCategory(categoryId: string): Promise<void> {
  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', categoryId);

  if (error) throw error;
}

interface CategoryStat {
  id: string;
  name: string;
  products: Array<{ current_stock: number; unit_cost: number }>;
}

export async function getCategoryStats(businessId: string): Promise<
  { id: string; name: string; productCount: number; totalValue: number }[]
> {
  const { data, error } = await supabase
    .from('categories')
    .select(`
      id,
      name,
      products:products(current_stock, unit_cost)
    `)
    .eq('business_id', businessId);

  if (error) throw error;

  const items = (data as unknown as CategoryStat[]) || [];

  return items.map((cat) => ({
    id: cat.id,
    name: cat.name,
    productCount: cat.products?.length || 0,
    totalValue: (cat.products || []).reduce(
      (sum, p) => sum + p.current_stock * p.unit_cost,
      0
    ),
  }));
}
