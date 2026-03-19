import { supabase } from '@/lib/supabase';
import type { DashboardStats, Alert, StockMovement } from '@/types';

export async function getDashboardStats(businessId: string): Promise<DashboardStats> {
  // Get total products count
  const { count: totalProducts, error: productsError } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true })
    .eq('business_id', businessId);

  if (productsError) throw productsError;

  // Get total stock value
  const { data: stockValueData, error: stockValueError } = await supabase
    .from('products')
    .select('current_stock, unit_cost')
    .eq('business_id', businessId);

  if (stockValueError) throw stockValueError;

  const stockValueItems = (stockValueData as unknown as Array<{ current_stock: number; unit_cost: number }>) || [];
  const totalStockValue = stockValueItems.reduce(
    (sum, p) => sum + (p.current_stock * p.unit_cost),
    0
  );

  // Get low stock count (below reorder point but above 0)
  const { data: lowStockData, error: lowStockError } = await supabase
    .from('products')
    .select('id')
    .eq('business_id', businessId)
    .gt('current_stock', 0)
    .lte('current_stock', 20);

  if (lowStockError) throw lowStockError;
  const lowStockCount = lowStockData?.length || 0;

  // Get critical stock count (0 stock)
  const { data: criticalData, error: criticalError } = await supabase
    .from('products')
    .select('id')
    .eq('business_id', businessId)
    .eq('current_stock', 0);

  if (criticalError) throw criticalError;
  const criticalStockCount = criticalData?.length || 0;

  // Get pending purchase orders
  const { count: pendingOrders, error: ordersError } = await supabase
    .from('purchase_orders')
    .select('*', { count: 'exact', head: true })
    .eq('business_id', businessId)
    .in('status', ['draft', 'sent', 'confirmed', 'partially_received']);

  if (ordersError) throw ordersError;

  // Get recent stock movements
  const { data: recentMovements, error: movementsError } = await supabase
    .from('stock_movements')
    .select(`
      *,
      product:products(*)
    `)
    .eq('business_id', businessId)
    .order('created_at', { ascending: false })
    .limit(10);

  if (movementsError) throw movementsError;

  // Get recent alerts
  const { data: recentAlerts, error: alertsError } = await supabase
    .from('alerts')
    .select(`
      *,
      product:products(*)
    `)
    .eq('business_id', businessId)
    .order('created_at', { ascending: false })
    .limit(10);

  if (alertsError) throw alertsError;

  // Get stock by category
  const { data: categoryData, error: categoryError } = await supabase
    .from('categories')
    .select(`
      name,
      products:products(current_stock, unit_cost)
    `)
    .eq('business_id', businessId);

  if (categoryError) throw categoryError;

  const categoryItems = categoryData as unknown as Array<{
    name: string;
    products: Array<{ current_stock: number; unit_cost: number }>;
  }>;

  const stockByCategory = (categoryItems || []).map((cat) => ({
    name: cat.name,
    count: cat.products?.length || 0,
    value: (cat.products || []).reduce(
      (sum, p) => sum + p.current_stock * p.unit_cost,
      0
    ),
  }));

  // Get stock trend (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const { data: trendData, error: trendError } = await supabase
    .from('stock_movements')
    .select('created_at, movement_type, quantity')
    .eq('business_id', businessId)
    .gte('created_at', thirtyDaysAgo.toISOString())
    .order('created_at', { ascending: true });

  if (trendError) throw trendError;

  // Group by date
  const stockTrendMap = new Map<string, { in: number; out: number }>();
  
  const trendItems = trendData as unknown as Array<{ created_at: string; movement_type: string; quantity: number }>;
  (trendItems || []).forEach((movement) => {
    const date = new Date(movement.created_at).toISOString().split('T')[0];
    const existing = stockTrendMap.get(date) || { in: 0, out: 0 };
    
    if (movement.movement_type === 'in') {
      existing.in += Math.abs(movement.quantity);
    } else if (movement.movement_type === 'out') {
      existing.out += Math.abs(movement.quantity);
    }
    
    stockTrendMap.set(date, existing);
  });

  const stockTrend = Array.from(stockTrendMap.entries()).map(([date, values]) => ({
    date,
    in: values.in,
    out: values.out,
  }));

  return {
    totalProducts: totalProducts || 0,
    totalStockValue,
    lowStockCount,
    criticalStockCount,
    outOfStockCount: criticalStockCount,
    overstockCount: 0,
    pendingOrders: pendingOrders || 0,
    recentMovements: (recentMovements as unknown as StockMovement[]) || [],
    recentAlerts: (recentAlerts as unknown as Alert[]) || [],
    stockByCategory,
    stockTrend,
  };
}
