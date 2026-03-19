# System Flowchart - VEE Inventory Management System

## Overview
This document provides a comprehensive system flowchart illustrating the data flow, processes, and interactions within the VEE (Visual Enterprise Inventory) Management System.

---

## Level 0: Context Diagram

```mermaid
flowchart TD
    subgraph External_Entities
        User[User/Browser]
        Admin[System Admin]
        GeminiAPI[Gemini AI API]
    end

    subgraph VEE_System
        FE[React Frontend]
        API[Supabase Client/API]
        Auth[Authentication Service]
        DB[(PostgreSQL Database)]
    end

    User -->|HTTP Requests| FE
    Admin -->|HTTP Requests| FE
    FE -->|REST/GraphQL| API
    API -->|Authentication| Auth
    API -->|CRUD Operations| DB
    FE -->|AI Requests| GeminiAPI
    
    DB -->|Query Results| API
    API -->|JSON Response| FE
    GeminiAPI -->|AI Response| FE

    style DB fill:#e1f5fe
    style FE fill:#fff3e0
    style API fill:#e8f5e9
```

---

## Level 1: Main Process Flow

```mermaid
flowchart TB
    subgraph User_Actions
        Start([User Accesses System]) --> AuthCheck{Authenticated?}
        AuthCheck -->|No| LoginPage[Show Login Page]
        LoginPage --> Login[User Logs In]
        Login --> AuthCheck
        
        AuthCheck -->|Yes| Dashboard[Show Dashboard]
    end

    subgraph Main_Modules
        Dashboard --> Choice{Choose Action}
        
        Choice -->|View Products| ProductList[Products List]
        ProductList -->|Add Product| AddProduct[Create Product Form]
        AddProduct --> SaveProduct[Save to Database]
        SaveProduct --> ProductList
        
        Choice -->|Manage Stock| StockMgmt[Stock Management]
        StockMgmt -->|Stock In| StockIn[Record Stock In]
        StockIn --> UpdateStock[Update Stock Level]
        UpdateStock --> CheckStock{Stock Level Check}
        CheckStock -->|Below Reorder| CreateAlert[Create Alert]
        CreateAlert --> StockMgmt
        CheckStock -->|OK| StockMgmt
        
        StockMgmt -->|Stock Out| StockOut[Record Stock Out]
        StockOut --> UpdateStock2[Update Stock Level]
        UpdateStock2 --> CheckStock2{Stock Level Check}
        CheckStock2 -->|Below Reorder| CreateAlert2[Create Alert]
        CreateAlert2 --> StockMgmt
        CheckStock2 -->|OK| StockMgmt
        
        Choice -->|View Alerts| AlertList[Alerts List]
        AlertList -->|View Details| AlertDetails[Alert Details]
        AlertList -->|Resolve| ResolveAlert[Resolve Alert]
        ResolveAlert --> UpdateAlert[Update Alert Status]
        UpdateAlert --> AlertList
        
        Choice -->|Analytics| AnalyticsDash[Analytics Dashboard]
        AnalyticsDash -->|Generate AI| AIRequest[AI Analysis Request]
        AIRequest -->|API Call| Gemini[Gemini AI API]
        Gemini --> AIResponse[AI Analysis Response]
        AIResponse --> DisplayAnalysis[Display Results]
        DisplayAnalysis --> AnalyticsDash
        
        Choice -->|Suppliers| SupplierList[Suppliers List]
        SupplierList -->|Add Supplier| AddSupplier[Create Supplier]
        AddSupplier --> SaveSupplier[Save to Database]
        SaveSupplier --> SupplierList
        
        Choice -->|Categories| CategoryList[Categories List]
        CategoryList -->|Add Category| AddCategory[Create Category]
        AddCategory --> SaveCategory[Save to Database]
        SaveCategory --> CategoryList
        
        Choice -->|Logout| Logout[User Logout]
        Logout --> Start
    end

    style Dashboard fill:#e3f2fd
    style ProductList fill:#fff3e0
    style StockMgmt fill:#e8f5e9
    style AlertList fill:#fce4ec
    style AnalyticsDash fill:#f3e5f5
```

---

## Level 2: Authentication Flow

```mermaid
flowchart TD
    Start([Start]) --> RouteCheck{Route Type}
    
    subgraph Public_Routes
        RouteCheck -->|Public| PublicPage[Show Public Page]
        PublicPage --> End([End])
    end
    
    subgraph Protected_Routes
        RouteCheck -->|Protected| CheckAuth{Is Authenticated?}
        CheckAuth -->|No| ShowLogin[Redirect to Login]
        ShowLogin --> UserLogin[User Enters Credentials]
        UserLogin --> Validate[Validate with Supabase]
        
        Validate -->|Success| CreateSession[Create Session]
        CreateSession --> FetchProfile[Fetch User Profile]
        FetchProfile -->|No Profile| AutoCreateProfile[Auto-create Profile & Business]
        AutoCreateProfile --> StoreSession[Store Session]
        StoreSession --> AccessPage[Access Protected Page]
        AccessPage --> End
        
        Validate -->|Failed| ShowError[Show Error Message]
        ShowError --> UserLogin
        
        CheckAuth -->|Yes| AccessPage2[Access Protected Page]
        AccessPage2 --> End
    end

    style CheckAuth fill:#fff3e0
    style Validate fill:#e8f5e9
    style FetchProfile fill:#fce4ec
```

---

## Level 3: Product Management Flow

```mermaid
flowchart TB
    Start([Start]) --> ViewProducts[View Products Page]
    
    ViewProducts --> SearchInput{User Enters Search?}
    SearchInput -->|Yes| ExecuteSearch[Execute Search Query]
    ExecuteSearch --> FilterResults[Filter Results]
    FilterResults --> DisplayResults[Display Filtered Products]
    
    SearchInput -->|No| DisplayAll[Display All Products]
    DisplayAll --> FilterDropdown{User Selects Filter?}
    
    FilterDropdown -->|Stock Status| FilterStock[Filter by Stock Status]
    FilterStock --> DisplayResults
    
    FilterDropdown -->|Category| FilterCategory[Filter by Category]
    FilterCategory --> DisplayResults
    
    DisplayResults --> SelectAction{User Selects Action}
    
    SelectAction -->|Add New| ShowAddForm[Show Add Product Form]
    ShowAddForm --> EnterDetails[Enter Product Details]
    EnterDetails --> ValidateInput{Validate Input}
    ValidateInput -->|Invalid| ShowAddForm
    ValidateInput -->|Valid| SaveProduct[Save to Database]
    SaveProduct --> SuccessMsg[Show Success Message]
    SuccessMsg --> ViewProducts
    
    SelectAction -->|Edit| ShowEditForm[Show Edit Form]
    ShowEditForm --> ModifyDetails[Modify Details]
    ModifyDetails --> ValidateInput2{Validate Input}
    ValidateInput2 -->|Invalid| ShowEditForm
    ValidateInput2 -->|Valid| UpdateProduct[Update in Database]
    UpdateProduct --> SuccessMsg2[Show Success Message]
    SuccessMsg2 --> ViewProducts
    
    SelectAction -->|Delete| ConfirmDelete[Show Delete Confirmation]
    ConfirmDelete -->|Confirm| DeleteProduct[Delete from Database]
    DeleteProduct --> SuccessMsg3[Show Success Message]
    SuccessMsg3 --> ViewProducts
    
    SelectAction -->|View History| ShowHistory[Show Stock History]
    ShowHistory --> ViewProducts

    style SaveProduct fill:#e8f5e9
    style UpdateProduct fill:#e8f5e9
    style DeleteProduct fill:#ffcdd2
```

---

## Level 4: Stock Movement & Alert Generation Flow

```mermaid
flowchart TD
    Start([Stock Movement Initiated]) --> SelectProduct[Select Product]
    SelectProduct --> MovementType{Select Movement Type}
    
    MovementType -->|Stock In| EnterReceived[Enter Received Quantity]
    MovementType -->|Stock Out| EnterDispatched[Enter Dispatched Quantity]
    MovementType -->|Adjustment| EnterAdjustment[Enter Adjustment Qty]
    
    EnterReceived --> CalculateNew[Calculate New Stock Level]
    EnterDispatched --> CalculateNew
    EnterAdjustment --> CalculateNew
    
    CalculateNew --> RecordMovement[Record Stock Movement]
    RecordMovement --> UpdateProduct[Update Product Stock]
    
    UpdateProduct --> CheckLevel{Stock Level Check}
    
    CheckLevel -->|Stock = 0| CreateCritical[Create Critical Alert]
    CreateCritical --> NotifyUser[Notify User]
    NotifyUser --> End
    
    CheckLevel -->|Stock <= Reorder Point| CreateLowStock[Create Low Stock Alert]
    CreateLowStock --> NotifyUser
    
    CheckLevel -->|Stock > Max Level| CreateOverstock[Create Overstock Alert]
    CreateOverstock --> NotifyUser
    
    CheckLevel -->|Stock OK| End

    style CreateCritical fill:#ffcdd2
    style CreateLowStock fill:#fff9c4
    style CreateOverstock fill:#bbdefb
```

---

## Level 5: AI Analysis Flow

```mermaid
flowchart TB
    Start([User Requests AI Analysis]) --> SelectAnalysis{Select Analysis Type}
    
    SelectAnalysis -->|Demand Forecast| PrepareForecast[Prepare Product Data]
    PrepareForecast --> FetchHistory[Fetch Historical Data]
    FetchHistory --> BuildPrompt[Build AI Prompt]
    BuildPrompt --> CallAPI[Call Gemini API]
    CallAPI --> ParseResponse{Parse AI Response}
    ParseResponse -->|Success| DisplayForecast[Display Forecast]
    ParseResponse -->|Error| UseFallback[Use Fallback Algorithm]
    UseFallback --> DisplayForecast
    
    SelectAnalysis -->|Reorder Suggestion| PrepareReorder[Prepare Product Data]
    PrepareReorder --> BuildPrompt2[Build AI Prompt]
    BuildPrompt2 --> CallAPI2[Call Gemini API]
    CallAPI2 --> ParseResponse2{Parse AI Response}
    ParseResponse2 -->|Success| DisplayReorder[Display Suggestions]
    ParseResponse2 -->|Error| UseFallback2[Use Fallback Algorithm]
    UseFallback2 --> DisplayReorder
    
    SelectAnalysis -->|Inventory Health| PrepareHealth[Prepare All Products Data]
    PrepareHealth --> FetchMovements[Fetch Stock Movements]
    FetchMovements --> BuildPrompt3[Build AI Prompt]
    BuildPrompt3 --> CallAPI3[Call Gemini API]
    CallAPI3 --> ParseResponse3{Parse AI Response}
    ParseResponse3 -->|Success| DisplayHealth[Display Health Analysis]
    ParseResponse3 -->|Error| UseFallback3[Use Fallback Algorithm]
    UseFallback3 --> DisplayHealth
    
    DisplayForecast --> End([End])
    DisplayReorder --> End
    DisplayHealth --> End

    style CallAPI fill:#e1f5fe
    style CallAPI2 fill:#e1f5fe
    style CallAPI3 fill:#e1f5fe
```

---

## Complete System Architecture Flow

```mermaid
flowchart TB
    subgraph Client_Layer
        Browser[Web Browser]
        Mobile[Mobile Device]
    end

    subgraph Frontend_React
        Router[React Router]
        State[React Context/State]
        Components[UI Components]
        Hooks[Custom Hooks]
    end

    subgraph Service_Layer
        AuthService[Auth Service]
        ProductService[Product Service]
        CategoryService[Category Service]
        SupplierService[Supplier Service]
        AlertService[Alert Service]
        DashboardService[Dashboard Service]
        AIService[AI Service]
    end

    subgraph External_Services
        Supabase[(Supabase Backend)]
        Gemini[Gemini AI API]
    end

    subgraph Database_Layer
        AuthDB[Auth Tables]
        BusinessDB[Business Data]
        ProductDB[Product Data]
        StockDB[Stock Data]
        AlertDB[Alert Data]
    end

    Browser --> Router
    Mobile --> Router
    Router --> Components
    Components --> Hooks
    Hooks --> State
    
    State --> AuthService
    State --> ProductService
    State --> CategoryService
    State --> SupplierService
    State --> AlertService
    State --> DashboardService
    State --> AIService
    
    AuthService --> Supabase
    ProductService --> Supabase
    CategoryService --> Supabase
    SupplierService --> Supabase
    AlertService --> Supabase
    DashboardService --> Supabase
    AIService --> Gemini
    
    Supabase --> AuthDB
    Supabase --> BusinessDB
    Supabase --> ProductDB
    Supabase --> StockDB
    Supabase --> AlertDB

    style Supabase fill:#e8f5e9
    style Gemini fill:#fff3e0
    style Frontend_React fill:#e3f2fd
    style Service_Layer fill:#f3e5f5
```

---

## Data Flow Diagrams

### Product Creation Flow

```mermaid
sequenceDiagram
    participant U as User
    participant P as Products Page
    participant S as Product Service
    participant DB as Database
    participant A as Alert System

    U->>P: Click "Add Product"
    P->>P: Show Product Form
    U->>P: Fill Product Details
    U->>P: Click "Save"
    P->>S: createProduct(productData)
    S->>DB: INSERT products
    DB->>S: Return new product
    S->>P: Return success
    P->>U: Show success message
    P->>U: Navigate to products list
```

### Stock Movement Flow

```mermaid
sequenceDiagram
    participant U as User
    participant P as Stock Page
    participant S as Product Service
    participant DB as Database
    participant A as Alert System
    participant N as Notification

    U->>P: Record Stock Movement
    P->>S: recordMovement(productId, type, qty)
    S->>DB: Get current stock
    S->>DB: INSERT stock_movements
    S->>DB: UPDATE products.stock
    DB->>S: Return updated product
    S->>A: Check stock levels
    A->>A: Evaluate thresholds
    alt Stock Level Critical
        A->>DB: INSERT alert
        A->>N: Trigger notification
        N->>U: Show alert
    else Stock Level OK
        A->>S: No action needed
    end
    S->>P: Return success
    P->>U: Show confirmation
```

### AI Analysis Flow

```mermaid
sequenceDiagram
    participant U as User
    participant A as Analytics Page
    participant AI as AI Service
    participant G as Gemini API
    participant DB as Database

    U->>A: Request Analysis
    A->>AI: generateAnalysis(type, params)
    AI->>DB: Fetch relevant data
    DB->>AI: Return data
    AI->>AI: Build prompt
    AI->>G: POST request
    G->>AI: Return analysis
    AI->>AI: Parse response
    AI->>A: Return results
    A->>U: Display analysis
```

---

## Error Handling Flow

```mermaid
flowchart TD
    Start([Error Occurs]) --> CheckType{Error Type}
    
    CheckType -->|Network| NetworkError[Show Network Error]
    NetworkError --> Retry{User Clicks Retry?}
    Retry -->|Yes| RetryAction[Retry Action]
    Retry -->|No| ShowMessage[Show Error Message]
    ShowMessage --> End
    
    CheckType -->|Authentication| AuthError[Show Auth Error]
    AuthError --> RedirectLogin[Redirect to Login]
    RedirectLogin --> End
    
    CheckType -->|Validation| ValidationError[Show Validation Errors]
    ValidationError --> UserFix[User Corrects Input]
    UserFix --> RetryAction
    
    CheckType -->|Database| DBError[Show Database Error]
    DBError --> LogError[Log Error Details]
    LogError --> ShowMessage
    
    CheckType -->|API| APIError[Show API Error]
    APIError --> CheckRetry{Retryable?}
    CheckRetry -->|Yes| RetryAction
    CheckRetry -->|No| ShowMessage
```

---

## Summary

| Flow Level | Description | Key Components |
|------------|-------------|----------------|
| Level 0 | Context Diagram | User, System, External APIs |
| Level 1 | Main Process Flow | Dashboard, Modules, Navigation |
| Level 2 | Authentication Flow | Login, Session, Profile |
| Level 3 | Product Management | CRUD Operations, Search, Filter |
| Level 4 | Stock Movement | Stock In/Out, Alert Generation |
| Level 5 | AI Analysis | Gemini API, Forecasting |
| Architecture | System Architecture | Client, Service, Database Layers |

---

## Key System Interactions

1. **User → Frontend**: HTTP requests via React components
2. **Frontend → Services**: Custom hooks call service layer
3. **Services → Supabase**: REST API calls to backend
4. **Services → Gemini**: AI API calls for analysis
5. **Database**: PostgreSQL with Row Level Security
6. **Real-time**: Supabase subscriptions for live updates

---

*Document Version: 1.0*  
*Generated for: VEE Inventory Management System*

