// VEE Inventory Management System - Type Definitions

export interface Business {
  id: string;
  name: string;
  slug: string;
  description?: string;
  industry?: string;
  logo_url?: string;
  currency: string;
  timezone: string;
  settings: BusinessSettings;
  created_at: string;
  updated_at: string;
}

export interface BusinessSettings {
  lowStockThreshold?: number;
  criticalStockThreshold?: number;
  enableAI?: boolean;
  alertEmail?: boolean;
  alertInApp?: boolean;
  theme?: 'light' | 'dark' | 'system';
}

export interface Profile {
  id: string;
  business_id?: string;
  first_name?: string;
  last_name?: string;
  avatar_url?: string;
  role: 'admin' | 'manager' | 'member';
  phone?: string;
  preferences: UserPreferences;
  created_at: string;
  updated_at: string;
}

export interface UserPreferences {
  theme?: 'light' | 'dark' | 'system';
  notifications?: boolean;
  emailAlerts?: boolean;
  language?: string;
}

export interface Category {
  id: string;
  business_id: string;
  name: string;
  description?: string;
  color: string;
  icon?: string;
  parent_id?: string;
  created_at: string;
  updated_at: string;
}

export interface Supplier {
  id: string;
  business_id: string;
  name: string;
  contact_name?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  tax_id?: string;
  payment_terms?: string;
  lead_time_days: number;
  is_active: boolean;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  business_id: string;
  sku: string;
  name: string;
  description?: string;
  category_id?: string;
  supplier_id?: string;
  current_stock: number;
  min_stock_level: number;
  max_stock_level: number;
  reorder_point: number;
  reorder_quantity: number;
  unit_of_measure: string;
  unit_cost: number;
  selling_price: number;
  location?: string;
  bin_number?: string;
  barcode?: string;
  qr_code?: string;
  status: 'active' | 'inactive' | 'discontinued';
  track_expiry: boolean;
  expiry_date?: string;
  ai_insights?: AIProductInsights;
  category?: Category;
  supplier?: Supplier;
  created_at: string;
  updated_at: string;
}

export interface AIProductInsights {
  demandForecast?: number;
  suggestedReorderPoint?: number;
  suggestedReorderQuantity?: number;
  trendDirection?: 'increasing' | 'decreasing' | 'stable';
  confidenceScore?: number;
  lastAnalyzed?: string;
}

export interface StockMovement {
  id: string;
  product_id: string;
  business_id: string;
  user_id?: string;
  movement_type: 'in' | 'out' | 'adjustment' | 'transfer';
  quantity: number;
  previous_stock: number;
  new_stock: number;
  reference_type?: string;
  reference_id?: string;
  notes?: string;
  unit_cost?: number;
  total_cost?: number;
  created_at: string;
  product?: Product;
  user?: Profile;
}

export interface Alert {
  id: string;
  business_id: string;
  product_id?: string;
  user_id?: string;
  alert_type: 'low_stock' | 'critical_stock' | 'overstock' | 'expiry' | 'reorder_suggested';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  message: string;
  is_read: boolean;
  is_resolved: boolean;
  resolved_at?: string;
  resolved_by?: string;
  suggested_action?: string;
  action_taken?: string;
  created_at: string;
  updated_at: string;
  product?: Product;
}

export interface PurchaseOrder {
  id: string;
  business_id: string;
  supplier_id?: string;
  user_id?: string;
  po_number: string;
  status: 'draft' | 'sent' | 'confirmed' | 'partially_received' | 'received' | 'cancelled';
  order_date: string;
  expected_delivery?: string;
  actual_delivery?: string;
  subtotal: number;
  tax_amount: number;
  shipping_cost: number;
  total_amount: number;
  notes?: string;
  terms?: string;
  created_at: string;
  updated_at: string;
  supplier?: Supplier;
  items?: PurchaseOrderItem[];
}

export interface PurchaseOrderItem {
  id: string;
  purchase_order_id: string;
  product_id: string;
  quantity_ordered: number;
  quantity_received: number;
  unit_price: number;
  total_price: number;
  notes?: string;
  created_at: string;
  product?: Product;
}

export interface AIInsight {
  id: string;
  business_id: string;
  product_id?: string;
  insight_type: 'demand_forecast' | 'reorder_suggestion' | 'trend_analysis' | 'anomaly_detection';
  data: Record<string, unknown>;
  confidence_score?: number;
  valid_from: string;
  valid_until?: string;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  business_id: string;
  user_id?: string;
  action: string;
  entity_type: string;
  entity_id?: string;
  old_values?: Record<string, unknown>;
  new_values?: Record<string, unknown>;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
  user?: Profile;
}

export interface DashboardStats {
  totalProducts: number;
  totalStockValue: number;
  lowStockCount: number;
  criticalStockCount: number;
  outOfStockCount: number;
  overstockCount: number;
  pendingOrders: number;
  recentMovements: StockMovement[];
  recentAlerts: Alert[];
  stockByCategory: { name: string; count: number; value: number }[];
  stockTrend: { date: string; in: number; out: number }[];
}

export interface OnboardingData {
  businessName: string;
  industry: string;
  currency: string;
  timezone: string;
  categories: string[];
  enableAI: boolean;
}

export type Theme = 'light' | 'dark' | 'system';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  created_at: string;
}
