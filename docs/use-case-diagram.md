# Use Case Diagram - VEE Inventory Management System

## Overview
The VEE (Visual Enterprise Inventory) system is a comprehensive inventory management solution that enables businesses to track products, manage suppliers, monitor stock levels, and leverage AI-powered insights for better decision-making.

---

## Actors

### 1. User (System Actor)
- **Description**: Any person using the system through the web interface
- **Type**: Primary Actor

### 2. Admin (System Actor)
- **Description**: User with elevated privileges who manages business settings and users
- **Type**: Primary Actor

### 3. System/AI Engine (System Actor)
- **Description**: Internal system component that processes data and generates AI insights
- **Type**: Supporting Actor

### 4. Database (System Actor)
- **Description**: Supabase PostgreSQL database that stores all data
- **Type**: Supporting Actor

### 5. External API (System Actor)
- **Description**: Gemini AI API for advanced analytics and predictions
- **Type**: Supporting Actor

---

## Use Cases

### Authentication Module

#### UC-001: User Registration
- **Actor**: User
- **Description**: Create a new account with email and password
- **Preconditions**: None
- **Postconditions**: User account created, business profile initialized

#### UC-002: User Login
- **Actor**: User
- **Description**: Authenticate existing user
- **Preconditions**: User must have registered account
- **Postconditions**: User session established, redirect to dashboard

#### UC-003: User Logout
- **Actor**: User
- **Description**: End current user session
- **Preconditions**: User must be logged in
- **Postconditions**: Session terminated

#### UC-004: Profile Management
- **Actor**: User
- **Description**: Update personal profile information
- **Preconditions**: User must be logged in
- **Postconditions**: Profile updated in database

---

### Dashboard Module

#### UC-005: View Dashboard
- **Actor**: User
- **Description**: Display inventory overview with key metrics
- **Preconditions**: User must be logged in
- **Postconditions**: Dashboard data displayed

#### UC-006: View Stock Alerts
- **Actor**: User
- **Description**: View critical, low stock, and overstock alerts
- **Preconditions**: User must be logged in
- **Postconditions**: Alerts list displayed

#### UC-007: View Recent Activity
- **Actor**: User
- **Description**: Display recent stock movements and changes
- **Preconditions**: User must be logged in
- **Postconditions**: Activity feed displayed

---

### Product Management Module

#### UC-008: View Products List
- **Actor**: User
- **Description**: Display all products with search and filters
- **Preconditions**: User must be logged in
- **Postconditions**: Products list displayed

#### UC-009: Create Product
- **Actor**: User
- **Description**: Add new product to inventory
- **Preconditions**: User must be logged in
- **Postconditions**: New product created in database

#### UC-010: Edit Product
- **Actor**: User
- **Description**: Modify existing product details
- **Preconditions**: Product must exist
- **Postconditions**: Product updated in database

#### UC-011: Delete Product
- **Actor**: User
- **Description**: Remove product from inventory
- **Preconditions**: Product must exist
- **Postconditions**: Product removed from database

#### UC-012: Search Products
- **Actor**: User
- **Description**: Find products by name, SKU, or barcode
- **Preconditions**: None
- **Postconditions**: Search results displayed

#### UC-013: Filter Products
- **Actor**: User
- **Description**: Filter products by stock status (all, low, critical, active)
- **Preconditions**: None
- **Postconditions**: Filtered list displayed

#### UC-014: View Product History
- **Actor**: User
- **Description**: View stock movement history for a product
- **Preconditions**: Product must exist
- **Postconditions**: Product history displayed

---

### Category Management Module

#### UC-015: View Categories
- **Actor**: User
- **Description**: Display all product categories
- **Preconditions**: User must be logged in
- **Postconditions**: Categories list displayed

#### UC-016: Create Category
- **Actor**: User
- **Description**: Add new product category
- **Preconditions**: User must be logged in
- **Postconditions**: New category created

#### UC-017: Edit Category
- **Actor**: User
- **Description**: Modify existing category
- **Preconditions**: Category must exist
- **Postconditions**: Category updated

#### UC-018: Delete Category
- **Actor**: User
- **Description**: Remove category
- **Preconditions**: Category must exist
- **Postconditions**: Category removed

---

### Supplier Management Module

#### UC-019: View Suppliers
- **Actor**: User
- **Description**: Display all suppliers
- **Preconditions**: User must be logged in
- **Postconditions**: Suppliers list displayed

#### UC-020: Create Supplier
- **Actor**: User
- **Description**: Add new supplier
- **Preconditions**: User must be logged in
- **Postconditions**: New supplier created

#### UC-021: Edit Supplier
- **Actor**: User
- **Description**: Modify supplier details
- **Preconditions**: Supplier must exist
- **Postconditions**: Supplier updated

#### UC-022: Delete Supplier
- **Actor**: User
- **Description**: Remove supplier
- **Preconditions**: Supplier must exist
- **Postconditions**: Supplier removed

---

### Stock Management Module

#### UC-023: Record Stock In
- **Actor**: User
- **Description**: Add stock to inventory (receiving)
- **Preconditions**: Product must exist
- **Postconditions**: Stock increased, movement recorded

#### UC-024: Record Stock Out
- **Actor**: User
- **Description**: Remove stock from inventory (sales/usage)
- **Preconditions**: Product must exist
- **Postconditions**: Stock decreased, movement recorded

#### UC-025: View Stock Movements
- **Actor**: User
- **Description**: Display stock movement history
- **Preconditions**: User must be logged in
- **Postconditions**: Movement history displayed

---

### Alert Management Module

#### UC-026: View Alerts
- **Actor**: User
- **Description**: Display all inventory alerts
- **Preconditions**: User must be logged in
- **Postconditions**: Alerts list displayed

#### UC-027: Mark Alert as Read
- **Actor**: User
- **Description**: Mark alert as read
- **Preconditions**: Alert must exist
- **Postconditions**: Alert marked as read

#### UC-028: Resolve Alert
- **Actor**: User
- **Description**: Mark alert as resolved with action taken
- **Preconditions**: Alert must exist
- **Postconditions**: Alert resolved

#### UC-029: Resolve All Alerts
- **Actor**: User
- **Description**: Mark all alerts as resolved
- **Preconditions**: At least one alert must exist
- **Postconditions**: All alerts resolved

#### UC-030: Filter Alerts
- **Actor**: User
- **Description**: Filter alerts by status, severity
- **Preconditions**: None
- **Postconditions**: Filtered alerts displayed

---

### Analytics Module

#### UC-031: View Analytics Dashboard
- **Actor**: User
- **Description**: Display comprehensive analytics and reports
- **Preconditions**: User must be logged in
- **Postconditions**: Analytics displayed

#### UC-032: View Stock Trends
- **Actor**: User
- **Description**: Display stock movement trends over time
- **Preconditions**: User must be logged in
- **Postconditions**: Trend charts displayed

#### UC-033: View Category Distribution
- **Actor**: User
- **Description**: Display products and value by category
- **Preconditions**: User must be logged in
- **Postconditions**: Distribution charts displayed

#### UC-034: Export Reports
- **Actor**: User
- **Description**: Export analytics data
- **Preconditions**: User must be logged in
- **Postconditions**: Report file generated

---

### AI Features Module

#### UC-035: Generate Demand Forecast
- **Actor**: User
- **Description**: AI-powered demand prediction for products
- **Preconditions**: Product must exist, historical data available
- **Postconditions**: Forecast displayed

#### UC-036: Get Reorder Suggestions
- **Actor**: User
- **Description**: AI-powered reorder recommendations
- **Preconditions**: Product must exist
- **Postconditions**: Suggestions displayed

#### UC-037: Analyze Inventory Health
- **Actor**: User
- **Description**: Overall inventory health assessment
- **Preconditions**: Products must exist
- **Postconditions**: Analysis report displayed

#### UC-038: Generate Product Description
- **Actor**: User
- **Description**: AI-generated product description
- **Preconditions**: Product name provided
- **Postconditions**: Description generated

#### UC-039: Suggest Optimal Stock Levels
- **Actor**: User
- **Description**: AI-powered optimal stock level recommendations
- **Preconditions**: Product must exist, sales history available
- **Postconditions**: Recommendations displayed

---

### Business Settings Module

#### UC-040: Manage Business Settings
- **Actor**: Admin
- **Description**: Configure business information and preferences
- **Preconditions**: User must be admin
- **Postconditions**: Settings updated

#### UC-041: Manage User Roles
- **Actor**: Admin
- **Description**: Assign and manage user roles
- **Preconditions**: User must be admin
- **Postconditions**: Roles updated

---

## Use Case Relationships

### Include Relationships
- UC-006 (View Stock Alerts) **includes** UC-027 (Mark Alert as Read)
- UC-008 (View Products) **includes** UC-012 (Search Products)
- UC-008 (View Products) **includes** UC-013 (Filter Products)
- UC-031 (View Analytics) **includes** UC-032 (View Stock Trends)
- UC-031 (View Analytics) **includes** UC-033 (View Category Distribution)

### Extend Relationships
- UC-029 (Resolve All Alerts) **extends** UC-028 (Resolve Alert)
- UC-039 (Suggest Optimal Stock Levels) **extends** UC-010 (Edit Product)

### Generalization
- **User** is a generalization of **Admin** (Admin inherits all User use cases plus additional ones)

---

## Use Case Diagram (Mermaid Syntax)

```mermaid
graph TB
    subgraph Actors
        User[User]
        Admin[Admin]
        System[System/AI]
        Database[(Database)]
        ExternalAPI[Gemini API]
    end

    subgraph Authentication
        UC001[User Registration]
        UC002[User Login]
        UC003[User Logout]
        UC004[Profile Management]
    end

    subgraph Dashboard
        UC005[View Dashboard]
        UC006[View Stock Alerts]
        UC007[View Recent Activity]
    end

    subgraph Product_Management
        UC008[View Products]
        UC009[Create Product]
        UC010[Edit Product]
        UC011[Delete Product]
        UC012[Search Products]
        UC013[Filter Products]
        UC014[View Product History]
    end

    subgraph Category_Management
        UC015[View Categories]
        UC016[Create Category]
        UC017[Edit Category]
        UC018[Delete Category]
    end

    subgraph Supplier_Management
        UC019[View Suppliers]
        UC020[Create Supplier]
        UC021[Edit Supplier]
        UC022[Delete Supplier]
    end

    subgraph Stock_Management
        UC023[Record Stock In]
        UC024[Record Stock Out]
        UC025[View Movements]
    end

    subgraph Alert_Management
        UC026[View Alerts]
        UC027[Mark as Read]
        UC028[Resolve Alert]
        UC029[Resolve All]
        UC030[Filter Alerts]
    end

    subgraph Analytics
        UC031[View Analytics]
        UC032[View Trends]
        UC033[View Distribution]
        UC034[Export Reports]
    end

    subgraph AI_Features
        UC035[Demand Forecast]
        UC036[Reorder Suggestions]
        UC037[Inventory Analysis]
        UC038[Product Description]
        UC039[Optimal Stock Levels]
    end

    subgraph Settings
        UC040[Business Settings]
        UC041[User Roles]
    end

    User --> UC001
    User --> UC002
    User --> UC003
    User --> UC004
    User --> UC005
    User --> UC006
    User --> UC007
    User --> UC008
    User --> UC009
    User --> UC010
    User --> UC011
    User --> UC012
    User --> UC013
    User --> UC014
    User --> UC015
    User --> UC016
    User --> UC017
    User --> UC018
    User --> UC019
    User --> UC020
    User --> UC021
    User --> UC022
    User --> UC023
    User --> UC024
    User --> UC025
    User --> UC026
    User --> UC027
    User --> UC028
    User --> UC029
    User --> UC030
    User --> UC031
    User --> UC032
    User --> UC033
    User --> UC034
    User --> UC035
    User --> UC036
    User --> UC037
    User --> UC038
    User --> UC039

    Admin --> UC040
    Admin --> UC041

    UC035 --> ExternalAPI
    UC036 --> ExternalAPI
    UC037 --> ExternalAPI
    UC038 --> ExternalAPI
    UC039 --> ExternalAPI

    UC001 --> Database
    UC002 --> Database
    UC003 --> Database
    UC004 --> Database
    UC005 --> Database
    UC006 --> Database
    UC007 --> Database
    UC008 --> Database
    UC009 --> Database
    UC010 --> Database
    UC011 --> Database
    UC012 --> Database
    UC013 --> Database
    UC014 --> Database
    UC015 --> Database
    UC016 --> Database
    UC017 --> Database
    UC018 --> Database
    UC019 --> Database
    UC020 --> Database
    UC021 --> Database
    UC022 --> Database
    UC023 --> Database
    UC024 --> Database
    UC025 --> Database
    UC026 --> Database
    UC027 --> Database
    UC028 --> Database
    UC029 --> Database
    UC030 --> Database
    UC031 --> Database
    UC032 --> Database
    UC033 --> Database
    UC034 --> Database
    UC035 --> Database
    UC036 --> Database
    UC037 --> Database
    UC038 --> Database
    UC039 --> Database
    UC040 --> Database
    UC041 --> Database
```

---

## Summary Statistics

| Category | Count |
|----------|-------|
| Total Actors | 5 |
| Total Use Cases | 41 |
| Authentication Module | 4 |
| Dashboard Module | 3 |
| Product Management | 7 |
| Category Management | 4 |
| Supplier Management | 4 |
| Stock Management | 3 |
| Alert Management | 5 |
| Analytics Module | 4 |
| AI Features Module | 5 |
| Settings Module | 2 |

---

*Document Version: 1.0*  
*Generated for: VEE Inventory Management System*

