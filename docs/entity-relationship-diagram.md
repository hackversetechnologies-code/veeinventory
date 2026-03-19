# Entity Relationship Diagram - VEE Inventory Management System

## Overview
This document provides a comprehensive Entity-Relationship (ER) diagram for the VEE Inventory Management System, based on the Supabase PostgreSQL database schema.

---

## Entities

### 1. businesses
| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK | Unique business identifier |
| name | VARCHAR(255) | NOT NULL | Business name |
| slug | VARCHAR(100) | UNIQUE, NOT NULL | URL-friendly identifier |
| description | TEXT | NULLABLE | Business description |
| industry | VARCHAR(100) | NULLABLE | Industry type |
| logo_url | TEXT | NULLABLE | Logo image URL |
| currency | VARCHAR(10) | DEFAULT 'USD' | Default currency |
| timezone | VARCHAR(50) | DEFAULT 'UTC' | Business timezone |
| settings | JSONB | DEFAULT '{}' | Additional settings |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation timestamp |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update timestamp |

---

### 2. profiles
| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK, FK → auth.users | User profile ID |
| business_id | UUID | FK → businesses | Associated business |
| first_name | VARCHAR(100) | NULLABLE | First name |
| last_name | VARCHAR(100) | NULLABLE | Last name |
| avatar_url | TEXT | NULLABLE | Profile picture URL |
| role | VARCHAR(50) | DEFAULT 'member' | User role (admin, member) |
| phone | VARCHAR(50) | NULLABLE | Phone number |
| preferences | JSONB | DEFAULT '{}' | User preferences |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation timestamp |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update timestamp |

---

### 3. categories
| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK | Category ID |
| business_id | UUID | FK → businesses, NOT NULL | Business owner |
| name | VARCHAR(255) | NOT NULL | Category name |
| description | TEXT | NULLABLE | Category description |
| color | VARCHAR(7) | DEFAULT '#3B82F6' | Display color |
| icon | VARCHAR(50) | NULLABLE | Icon name |
| parent_id | UUID | FK → categories | Parent category (hierarchical) |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation timestamp |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update timestamp |

---

### 4. suppliers
| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK | Supplier ID |
| business_id | UUID | FK → businesses, NOT NULL | Business owner |
| name | VARCHAR(255) | NOT NULL | Company name |
| contact_name | VARCHAR(255) | NULLABLE | Contact person |
| email | VARCHAR(255) | NULLABLE | Email address |
| phone | VARCHAR(50) | NULLABLE | Phone number |
| address | TEXT | NULLABLE | Street address |
| city | VARCHAR(100) | NULLABLE | City |
| country | VARCHAR(100) | NULLABLE | Country |
| tax_id | VARCHAR(100) | NULLABLE | Tax identification |
| payment_terms | VARCHAR(255) | NULLABLE | Payment terms |
| lead_time_days | INTEGER | DEFAULT 7 | Delivery lead time |
| is_active | BOOLEAN | DEFAULT true | Active status |
| notes | TEXT | NULLABLE | Additional notes |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation timestamp |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update timestamp |

---

### 5. products
| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK | Product ID |
| business_id | UUID | FK → businesses, NOT NULL | Business owner |
| sku | VARCHAR(100) | NOT NULL | Stock Keeping Unit |
| name | VARCHAR(255) | NOT NULL | Product name |
| description | TEXT | NULLABLE | Product description |
| category_id | UUID | FK → categories | Associated category |
| supplier_id | UUID | FK → suppliers | Preferred supplier |
| current_stock | INTEGER | DEFAULT 0 | Current inventory level |
| min_stock_level | INTEGER | DEFAULT 10 | Minimum stock threshold |
| max_stock_level | INTEGER | DEFAULT 100 | Maximum stock threshold |
| reorder_point | INTEGER | DEFAULT 20 | Reorder trigger level |
| reorder_quantity | INTEGER | DEFAULT 50 | Default reorder quantity |
| unit_of_measure | VARCHAR(50) | DEFAULT 'pieces' | Unit type |
| unit_cost | DECIMAL(12,2) | DEFAULT 0 | Cost per unit |
| selling_price | DECIMAL(12,2) | DEFAULT 0 | Selling price per unit |
| location | VARCHAR(255) | NULLABLE | Storage location |
| bin_number | VARCHAR(100) | NULLABLE | Bin location |
| barcode | VARCHAR(255) | NULLABLE | Barcode value |
| qr_code | TEXT | NULLABLE | QR code data |
| status | VARCHAR(50) | DEFAULT 'active' | Product status |
| track_expiry | BOOLEAN | DEFAULT false | Track expiration |
| expiry_date | DATE | NULLABLE | Expiration date |
| ai_insights | JSONB | DEFAULT '{}' | AI-generated insights |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation timestamp |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update timestamp |

**Unique Constraint**: (business_id, sku)

---

### 6. stock_movements
| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK | Movement ID |
| product_id | UUID | FK → products, NOT NULL | Product affected |
| business_id | UUID | FK → businesses, NOT NULL | Business owner |
| user_id | UUID | FK → profiles | User who made change |
| movement_type | VARCHAR(50) | NOT NULL | Type (in, out, adjustment) |
| quantity | INTEGER | NOT NULL | Quantity changed |
| previous_stock | INTEGER | NOT NULL | Stock before change |
| new_stock | INTEGER | NOT NULL | Stock after change |
| reference_type | VARCHAR(50) | NULLABLE | Reference entity type |
| reference_id | UUID | NULLABLE | Reference entity ID |
| notes | TEXT | NULLABLE | Movement notes |
| unit_cost | DECIMAL(12,2) | NULLABLE | Unit cost at time |
| total_cost | DECIMAL(12,2) | NULLABLE | Total cost |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation timestamp |

---

### 7. alerts
| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK | Alert ID |
| business_id | UUID | FK → businesses, NOT NULL | Business owner |
| product_id | UUID | FK → products | Related product |
| user_id | UUID | FK → profiles | Assigned user |
| alert_type | VARCHAR(50) | NOT NULL | Alert type |
| severity | VARCHAR(20) | DEFAULT 'medium' | Severity level |
| title | VARCHAR(255) | NOT NULL | Alert title |
| message | TEXT | NOT NULL | Alert message |
| is_read | BOOLEAN | DEFAULT false | Read status |
| is_resolved | BOOLEAN | DEFAULT false | Resolution status |
| resolved_at | TIMESTAMP | NULLABLE | Resolution timestamp |
| resolved_by | UUID | FK → profiles | Resolver user |
| suggested_action | TEXT | NULLABLE | Recommended action |
| action_taken | TEXT | NULLABLE | Action actually taken |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation timestamp |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update timestamp |

---

### 8. purchase_orders
| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK | PO ID |
| business_id | UUID | FK → businesses, NOT NULL | Business owner |
| supplier_id | UUID | FK → suppliers | Supplier |
| user_id | UUID | FK → profiles | Created by |
| po_number | VARCHAR(100) | UNIQUE, NOT NULL | PO Number |
| status | VARCHAR(50) | DEFAULT 'draft' | PO status |
| order_date | DATE | DEFAULT CURRENT_DATE | Order date |
| expected_delivery | DATE | NULLABLE | Expected delivery |
| actual_delivery | DATE | NULLABLE | Actual delivery |
| subtotal | DECIMAL(12,2) | DEFAULT 0 | Subtotal amount |
| tax_amount | DECIMAL(12,2) | DEFAULT 0 | Tax amount |
| shipping_cost | DECIMAL(12,2) | DEFAULT 0 | Shipping cost |
| total_amount | DECIMAL(12,2) | DEFAULT 0 | Total amount |
| notes | TEXT | NULLABLE | Notes |
| terms | TEXT | NULLABLE | Terms and conditions |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation timestamp |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update timestamp |

---

### 9. purchase_order_items
| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK | Item ID |
| purchase_order_id | UUID | FK → purchase_orders, NOT NULL | Parent PO |
| product_id | UUID | FK → products, NOT NULL | Product ordered |
| quantity_ordered | INTEGER | NOT NULL | Ordered quantity |
| quantity_received | INTEGER | DEFAULT 0 | Received quantity |
| unit_price | DECIMAL(12,2) | NOT NULL | Price per unit |
| total_price | DECIMAL(12,2) | NOT NULL | Total price |
| notes | TEXT | NULLABLE | Item notes |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation timestamp |

---

### 10. ai_insights
| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK | Insight ID |
| business_id | UUID | FK → businesses, NOT NULL | Business owner |
| product_id | UUID | FK → products | Related product |
| insight_type | VARCHAR(50) | NOT NULL | Type of insight |
| data | JSONB | NOT NULL | Insight data |
| confidence_score | DECIMAL(3,2) | NULLABLE | Confidence level |
| valid_from | TIMESTAMP | DEFAULT NOW() | Valid from date |
| valid_until | TIMESTAMP | NULLABLE | Valid until date |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation timestamp |

---

### 11. activity_log
| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK | Log ID |
| business_id | UUID | FK → businesses, NOT NULL | Business owner |
| user_id | UUID | FK → profiles | User who performed action |
| action | VARCHAR(100) | NOT NULL | Action performed |
| entity_type | VARCHAR(50) | NOT NULL | Entity type |
| entity_id | UUID | NULLABLE | Entity ID |
| old_values | JSONB | NULLABLE | Previous values |
| new_values | JSONB | NULLABLE | New values |
| ip_address | INET | NULLABLE | IP address |
| user_agent | TEXT | NULLABLE | Browser/Client info |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation timestamp |

---

## Relationships

| # | Relationship | Entity 1 | Entity 2 | Type | Description |
|---|--------------|----------|----------|------|-------------|
| 1 | owns | business | profile | 1:N | A business can have multiple users |
| 2 | belongs_to | profile | business | N:1 | Each profile belongs to one business |
| 3 | owns | business | category | 1:N | A business can have multiple categories |
| 4 | belongs_to | category | business | N:1 | Each category belongs to one business |
| 5 | parent_of | category | category | 1:N | Categories can have subcategories |
| 6 | owns | business | supplier | 1:N | A business can have multiple suppliers |
| 7 | belongs_to | supplier | business | N:1 | Each supplier belongs to one business |
| 8 | owns | business | product | 1:N | A business can have multiple products |
| 9 | belongs_to | product | business | N:1 | Each product belongs to one business |
| 10 | categorized_as | product | category | N:1 | Products belong to one category |
| 11 | supplied_by | product | supplier | N:1 | Products have one preferred supplier |
| 12 | has | product | stock_movement | 1:N | Products have multiple movements |
| 13 | tracked_by | stock_movement | product | N:1 | Each movement tracks one product |
| 14 | performed_by | stock_movement | profile | N:1 | Movements are performed by users |
| 15 | owns | business | alert | 1:N | A business can have multiple alerts |
| 16 | triggers | product | alert | 1:N | Products can trigger multiple alerts |
| 17 | assigned_to | alert | profile | N:1 | Alerts can be assigned to users |
| 18 | owns | business | purchase_order | 1:N | A business can have multiple POs |
| 19 | placed_with | purchase_order | supplier | N:1 | POs are placed with suppliers |
| 20 | created_by | purchase_order | profile | N:1 | POs are created by users |
| 21 | contains | purchase_order | purchase_order_item | 1:N | POs contain multiple items |
| 22 | orders | purchase_order_item | product | N:1 | PO items order specific products |
| 23 | owns | business | ai_insight | 1:N | A business can have multiple insights |
| 24 | analyzes | ai_insight | product | N:1 | Insights analyze products |
| 25 | owns | business | activity_log | 1:N | A business can have multiple log entries |
| 26 | performed_by | activity_log | profile | N:1 | Logs record user actions |

---

## ER Diagram (Mermaid Syntax)

```mermaid
erDiagram
    businesses ||--o{ profiles : "owns"
    businesses ||--o{ categories : "owns"
    businesses ||--o{ suppliers : "owns"
    businesses ||--o{ products : "owns"
    businesses ||--o{ stock_movements : "owns"
    businesses ||--o{ alerts : "owns"
    businesses ||--o{ purchase_orders : "owns"
    businesses ||--o{ ai_insights : "owns"
    businesses ||--o{ activity_log : "owns"

    profiles }o--|| auth.users : "references"
    
    categories ||--o{ categories : "parent_of"
    
    products }o--|| categories : "categorized_as"
    products }o--|| suppliers : "supplied_by"
    
    stock_movements }o--|| products : "tracks"
    stock_movements }o--|| profiles : "performed_by"
    
    alerts }o--|| products : "triggers"
    alerts }o--|| profiles : "assigned_to"
    alerts }o-- : "resolved_by"
    
    purchase|| profiles_orders }o--|| suppliers : "placed_with"
    purchase_orders }o--|| profiles : "created_by"
    purchase_orders ||--o{ purchase_order_items : "contains"
    
    purchase_order_items }o--|| products : "orders"
    
    ai_insights }o--|| products : "analyzes"
    
    activity_log }o--|| profiles : "performed_by"

    businesses {
        uuid id PK
        varchar name
        varchar slug UK
        text description
        varchar industry
        text logo_url
        varchar currency
        varchar timezone
        jsonb settings
        timestamp created_at
        timestamp updated_at
    }

    profiles {
        uuid id PK
        uuid business_id FK
        varchar first_name
        varchar last_name
        text avatar_url
        varchar role
        varchar phone
        jsonb preferences
        timestamp created_at
        timestamp updated_at
    }

    categories {
        uuid id PK
        uuid business_id FK
        varchar name
        text description
        varchar color
        varchar icon
        uuid parent_id FK
        timestamp created_at
        timestamp updated_at
    }

    suppliers {
        uuid id PK
        uuid business_id FK
        varchar name
        varchar contact_name
        varchar email
        varchar phone
        text address
        varchar city
        varchar country
        varchar tax_id
        varchar payment_terms
        int lead_time_days
        bool is_active
        text notes
        timestamp created_at
        timestamp updated_at
    }

    products {
        uuid id PK
        uuid business_id FK
        varchar sku
        varchar name
        text description
        uuid category_id FK
        uuid supplier_id FK
        int current_stock
        int min_stock_level
        int max_stock_level
        int reorder_point
        int reorder_quantity
        varchar unit_of_measure
        decimal unit_cost
        decimal selling_price
        varchar location
        varchar bin_number
        varchar barcode
        varchar qr_code
        varchar status
        bool track_expiry
        date expiry_date
        jsonb ai_insights
        timestamp created_at
        timestamp updated_at
    }

    stock_movements {
        uuid id PK
        uuid product_id FK
        uuid business_id FK
        uuid user_id FK
        varchar movement_type
        int quantity
        int previous_stock
        int new_stock
        varchar reference_type
        uuid reference_id
        text notes
        decimal unit_cost
        decimal total_cost
        timestamp created_at
    }

    alerts {
        uuid id PK
        uuid business_id FK
        uuid product_id FK
        uuid user_id FK
        varchar alert_type
        varchar severity
        varchar title
        text message
        bool is_read
        bool is_resolved
        timestamp resolved_at
        uuid resolved_by FK
        text suggested_action
        text action_taken
        timestamp created_at
        timestamp updated_at
    }

    purchase_orders {
        uuid id PK
        uuid business_id FK
        uuid supplier_id FK
        uuid user_id FK
        varchar po_number UK
        varchar status
        date order_date
        date expected_delivery
        date actual_delivery
        decimal subtotal
        decimal tax_amount
        decimal shipping_cost
        decimal total_amount
        text notes
        text terms
        timestamp created_at
        timestamp updated_at
    }

    purchase_order_items {
        uuid id PK
        uuid purchase_order_id FK
        uuid product_id FK
        int quantity_ordered
        int quantity_received
        decimal unit_price
        decimal total_price
        text notes
        timestamp created_at
    }

    ai_insights {
        uuid id PK
        uuid business_id FK
        uuid product_id FK
        varchar insight_type
        jsonb data
        decimal confidence_score
        timestamp valid_from
        timestamp valid_until
        timestamp created_at
    }

    activity_log {
        uuid id PK
        uuid business_id FK
        uuid user_id FK
        varchar action
        varchar entity_type
        uuid entity_id
        jsonb old_values
        jsonb new_values
        inet ip_address
        text user_agent
        timestamp created_at
    }
```

---

## Database Indexes

| Table | Index Name | Columns | Description |
|-------|------------|---------|-------------|
| products | idx_products_business_id | business_id | Query by business |
| products | idx_products_category_id | category_id | Query by category |
| products | idx_products_supplier_id | supplier_id | Query by supplier |
| products | idx_products_status | status | Filter by status |
| products | idx_products_sku | sku | Unique SKU lookup |
| stock_movements | idx_stock_movements_product_id | product_id | Product history |
| stock_movements | idx_stock_movements_business_id | business_id | Business filtering |
| stock_movements | idx_stock_movements_created_at | created_at | Date range queries |
| alerts | idx_alerts_business_id | business_id | Business filtering |
| alerts | idx_alerts_product_id | product_id | Product alerts |
| alerts | idx_alerts_is_read | is_read | Unread filter |
| alerts | idx_alerts_created_at | created_at | Date filtering |
| categories | idx_categories_business_id | business_id | Business categories |
| suppliers | idx_suppliers_business_id | business_id | Business suppliers |
| purchase_orders | idx_purchase_orders_business_id | business_id | Business POs |
| activity_log | idx_activity_log_business_id | business_id | Business logs |
| activity_log | idx_activity_log_created_at | created_at | Date filtering |

---

## Key Business Rules

1. **Multi-tenancy**: All data is isolated by business_id (enforced by RLS policies)
2. **Stock Level Enforcement**: Automatic alerts are triggered when stock falls below reorder_point or reaches zero
3. **Unique SKU**: Each product SKU must be unique within a business
4. **Cascading Deletes**: Deleting a business removes all related data
5. **Profile Auto-creation**: New authenticated users automatically get a business and profile created

---

## Summary

| Metric | Count |
|--------|-------|
| Total Entities | 11 |
| Total Relationships | 26 |
| Tables with Foreign Keys | 11 |
| Tables with Indexes | 11 |

---

*Document Version: 1.0*  
*Generated for: VEE Inventory Management System*  
*Database: Supabase PostgreSQL*

