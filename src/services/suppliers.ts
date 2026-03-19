import { supabase } from '@/lib/supabase';
import type { Supplier } from '@/types';

export async function getSuppliers(businessId: string): Promise<Supplier[]> {
  const { data, error } = await supabase
    .from('suppliers')
    .select('*')
    .eq('business_id', businessId)
    .eq('is_active', true)
    .order('name');

  if (error) throw error;
  return (data as unknown as Supplier[]) || [];
}

export async function getSupplierById(supplierId: string): Promise<Supplier | null> {
  const { data, error } = await supabase
    .from('suppliers')
    .select('*')
    .eq('id', supplierId)
    .single();

  if (error) throw error;
  return data as unknown as Supplier;
}

export async function createSupplier(supplier: Partial<Supplier>): Promise<Supplier> {
  const { data, error } = await supabase
    .from('suppliers')
    .insert(supplier as Record<string, unknown>)
    .select()
    .single();

  if (error) throw error;
  return data as unknown as Supplier;
}

export async function updateSupplier(supplierId: string, updates: Partial<Supplier>): Promise<Supplier> {
  const { data, error } = await supabase
    .from('suppliers')
    .update(updates as Record<string, unknown>)
    .eq('id', supplierId)
    .select()
    .single();

  if (error) throw error;
  return data as unknown as Supplier;
}

export async function deleteSupplier(supplierId: string): Promise<void> {
  const { error } = await supabase
    .from('suppliers')
    .delete()
    .eq('id', supplierId);

  if (error) throw error;
}

interface SupplierStat {
  id: string;
  name: string;
  products: Array<{ current_stock: number; unit_cost: number }>;
}

export async function getSupplierStats(businessId: string): Promise<
  { id: string; name: string; productCount: number; totalValue: number }[]
> {
  const { data, error } = await supabase
    .from('suppliers')
    .select(`
      id,
      name,
      products:products(current_stock, unit_cost)
    `)
    .eq('business_id', businessId)
    .eq('is_active', true);

  if (error) throw error;

  const items = (data as unknown as SupplierStat[]) || [];

  return items.map((sup) => ({
    id: sup.id,
    name: sup.name,
    productCount: sup.products?.length || 0,
    totalValue: (sup.products || []).reduce(
      (sum, p) => sum + p.current_stock * p.unit_cost,
      0
    ),
  }));
}
