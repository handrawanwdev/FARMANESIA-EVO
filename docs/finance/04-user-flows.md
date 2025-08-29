# Finance Module - User Flow Diagrams

## Overview
Dokumen ini menjelaskan user flow untuk semua operasi utama dalam modul Finance FARMANESIA-EVO dari perspektif pengguna.

## 1. Dashboard Access Flow

```mermaid
flowchart TD
    A[User Login] --> B{Authentication Valid?}
    B -->|No| C[Redirect to Login]
    B -->|Yes| D{User Role Check}
    D -->|Admin/Manager/Finance| E[Access Finance Dashboard]
    D -->|Cashier| F[Redirect to POS]
    D -->|Other| G[Access Denied]
    
    E --> H[Load Dashboard Data]
    H --> I{API Response?}
    I -->|Success| J[Display Real Data]
    I -->|Error/Timeout| K[Display Mock Data]
    I -->|Loading| L[Show Loading State]
    
    J --> M[Dashboard Ready]
    K --> N[Show Offline Indicator]
    L --> H
    
    M --> O[User Interactions Available]
    N --> O
    
    O --> P[View Charts]
    O --> Q[Filter Data]
    O --> R[Export Reports]
    O --> S[Navigate to Submodules]
```

## 2. Income Transaction Flow

```mermaid
flowchart TD
    A[Access Income Page] --> B[Load Income Data]
    B --> C{Data Loaded?}
    C -->|Yes| D[Display Income List]
    C -->|No| E[Show Loading]
    E --> B
    
    D --> F[User Actions]
    F --> G[Add New Income]
    F --> H[Edit Existing]
    F --> I[Delete Income]
    F --> J[Filter/Search]
    F --> K[Export Data]
    
    G --> L[Open Income Form]
    L --> M[Fill Form Fields]
    M --> N[Select Category]
    N --> O[Choose Payment Method]
    O --> P[Enter Amount]
    P --> Q[Add Description]
    Q --> R[Submit Form]
    
    R --> S{Validation OK?}
    S -->|No| T[Show Validation Errors]
    T --> M
    S -->|Yes| U[Send to API]
    
    U --> V{API Success?}
    V -->|Yes| W[Show Success Message]
    V -->|No| X[Show Error Message]
    
    W --> Y[Update Income List]
    X --> Z[Keep Form Open]
    Y --> D
    Z --> M
    
    H --> AA[Load Transaction Data]
    AA --> AB[Pre-fill Form]
    AB --> M
    
    I --> AC{Confirm Delete?}
    AC -->|No| D
    AC -->|Yes| AD[Delete Transaction]
    AD --> AE{Delete Success?}
    AE -->|Yes| AF[Remove from List]
    AE -->|No| AG[Show Error]
    AF --> D
    AG --> D
```

## 3. Expense Management Flow

```mermaid
flowchart TD
    A[Access Expenses Page] --> B[Load Expense Data]
    B --> C[Display Expenses List]
    
    C --> D[User Actions]
    D --> E[Add New Expense]
    D --> F[Edit Expense]
    D --> G[View Details]
    D --> H[Filter by Category]
    D --> I[Filter by Date]
    D --> J[Export to Excel/PDF]
    
    E --> K[Open Expense Form]
    K --> L[Select Expense Category]
    L --> M[Choose Account]
    M --> N{Check Account Balance}
    N -->|Insufficient| O[Show Balance Warning]
    N -->|Sufficient| P[Enter Amount]
    
    O --> Q[Choose Different Account]
    Q --> M
    P --> R[Add Description]
    R --> S[Upload Receipt (Optional)]
    S --> T[Set Expense Date]
    T --> U[Submit Expense]
    
    U --> V{Form Valid?}
    V -->|No| W[Show Validation Errors]
    W --> K
    V -->|Yes| X[Process Expense]
    
    X --> Y{API Success?}
    Y -->|Yes| Z[Update Account Balance]
    Y -->|No| AA[Show Error Message]
    
    Z --> BB[Create Ledger Entry]
    BB --> CC[Show Success Message]
    CC --> DD[Refresh Expense List]
    AA --> K
    DD --> C
```

## 4. Transfer Between Accounts Flow

```mermaid
flowchart TD
    A[Access Transfers Page] --> B[Load Accounts & Transfers]
    B --> C[Display Transfer Interface]
    
    C --> D[User Initiates Transfer]
    D --> E[Select Source Account]
    E --> F{Account Selected?}
    F -->|No| G[Show Account Required Error]
    F -->|Yes| H[Display Account Balance]
    
    G --> E
    H --> I[Select Destination Account]
    I --> J{Different Account?}
    J -->|No| K[Show Same Account Error]
    J -->|Yes| L[Enter Transfer Amount]
    
    K --> I
    L --> M{Amount Valid?}
    M -->|No| N[Show Amount Error]
    M -->|Yes| O{Sufficient Balance?}
    
    N --> L
    O -->|No| P[Show Insufficient Funds]
    O -->|Yes| Q[Add Transfer Notes]
    
    P --> L
    Q --> R[Review Transfer Details]
    R --> S[Confirm Transfer]
    
    S --> T{User Confirms?}
    T -->|No| U[Cancel Transfer]
    T -->|Yes| V[Process Transfer]
    
    U --> C
    V --> W{Transfer Success?}
    W -->|Yes| X[Update Both Account Balances]
    W -->|No| Y[Show Transfer Error]
    
    X --> Z[Create Transfer Record]
    Z --> AA[Create Ledger Entries]
    AA --> BB[Show Success Message]
    BB --> CC[Refresh Transfer History]
    Y --> R
    CC --> C
```

## 5. Invoice Management Flow

```mermaid
flowchart TD
    A[Access Invoices Page] --> B[Load Invoice Data]
    B --> C[Display Invoice List]
    
    C --> D[User Actions]
    D --> E[Create New Invoice]
    D --> F[View Invoice Details]
    D --> G[Record Payment]
    D --> H[Mark as Received]
    D --> I[Filter Invoices]
    D --> J[Export Invoice Data]
    
    E --> K[Open Invoice Form]
    K --> L[Enter Supplier Info]
    L --> M[Set Invoice Date & Due Date]
    M --> N[Add Invoice Items]
    N --> O[Enter Product Details]
    O --> P[Set Quantity & Price]
    P --> Q[Calculate Total]
    Q --> R{Add More Items?}
    R -->|Yes| N
    R -->|No| S[Review Invoice]
    
    S --> T[Submit Invoice]
    T --> U{Validation OK?}
    U -->|No| V[Show Validation Errors]
    U -->|Yes| W[Save Invoice]
    
    V --> K
    W --> X[Show Success Message]
    X --> Y[Refresh Invoice List]
    Y --> C
    
    G --> Z[Open Payment Form]
    Z --> AA[Enter Payment Amount]
    AA --> BB[Select Payment Method]
    BB --> CC[Set Payment Date]
    CC --> DD[Add Payment Notes]
    DD --> EE[Submit Payment]
    
    EE --> FF{Payment Valid?}
    FF -->|No| GG[Show Payment Errors]
    FF -->|Yes| HH[Record Payment]
    
    GG --> Z
    HH --> II[Update Invoice Status]
    II --> JJ{Fully Paid?}
    JJ -->|Yes| KK[Mark as Paid]
    JJ -->|No| LL[Mark as Partial]
    
    KK --> MM[Show Payment Success]
    LL --> MM
    MM --> Y
```

## 6. Financial Reports Flow

```mermaid
flowchart TD
    A[Access Reports Page] --> B[Display Report Options]
    
    B --> C[User Selects Report Type]
    C --> D[Income Statement]
    C --> E[Balance Sheet]
    C --> F[Cash Flow Statement]
    C --> G[Tax Report]
    C --> H[Custom Report]
    
    D --> I[Set Date Range]
    E --> I
    F --> I
    G --> I
    H --> J[Configure Custom Filters]
    
    J --> I
    I --> K[Select Branches (if applicable)]
    K --> L[Choose Report Format]
    L --> M[Preview/PDF/Excel]
    
    M --> N[Generate Report]
    N --> O{Report Generated?}
    O -->|Yes| P[Display Report]
    O -->|No| Q[Show Generation Error]
    
    Q --> R[Retry Generation]
    R --> N
    P --> S[User Actions on Report]
    
    S --> T[Export to PDF]
    S --> U[Export to Excel]
    S --> V[Print Report]
    S --> W[Email Report]
    S --> X[Save as Template]
    
    T --> Y[Download PDF]
    U --> Z[Download Excel]
    V --> AA[Print Dialog]
    W --> BB[Email Form]
    X --> CC[Save Template]
    
    Y --> DD[Report Actions Complete]
    Z --> DD
    AA --> DD
    BB --> EE[Send Email]
    CC --> DD
    EE --> DD
    DD --> P
```

## 7. Ledger Entry Flow

```mermaid
flowchart TD
    A[Access Ledger Page] --> B[Load Ledger Entries]
    B --> C[Display Ledger View]
    
    C --> D[User Actions]
    D --> E[View Entries]
    D --> F[Create Journal Entry]
    D --> G[Filter by Account]
    D --> H[Filter by Date]
    D --> I[Search Entries]
    D --> J[Export Ledger]
    
    F --> K[Open Journal Entry Form]
    K --> L[Enter Journal Date]
    L --> M[Add Description]
    M --> N[Add Debit Entry]
    N --> O[Select Account Code]
    O --> P[Enter Debit Amount]
    P --> Q[Add Credit Entry]
    Q --> R[Select Credit Account]
    R --> S[Enter Credit Amount]
    
    S --> T{Balanced Entry?}
    T -->|No| U[Show Balance Error]
    T -->|Yes| V[Review Journal Entry]
    
    U --> W[Adjust Amounts]
    W --> N
    V --> X[Submit Journal Entry]
    
    X --> Y{Validation OK?}
    Y -->|No| Z[Show Validation Errors]
    Y -->|Yes| AA[Save Journal Entry]
    
    Z --> K
    AA --> BB[Update Account Balances]
    BB --> CC[Show Success Message]
    CC --> DD[Refresh Ledger View]
    DD --> C
    
    E --> EE[View Entry Details]
    EE --> FF[Show Related Transaction]
    FF --> GG[Navigate to Source]
    GG --> HH[Return to Ledger]
    HH --> C
```

## 8. Data Export Flow

```mermaid
flowchart TD
    A[User Clicks Export] --> B[Open Export Modal]
    B --> C[Select Export Type]
    
    C --> D[Excel Export]
    C --> E[PDF Export]
    C --> F[CSV Export]
    
    D --> G[Configure Excel Options]
    E --> H[Configure PDF Options]
    F --> I[Configure CSV Options]
    
    G --> J[Select Date Range]
    H --> J
    I --> J
    
    J --> K[Choose Data Filters]
    K --> L[Select Columns]
    L --> M[Preview Export]
    
    M --> N{Preview OK?}
    N -->|No| O[Modify Settings]
    N -->|Yes| P[Generate Export]
    
    O --> G
    P --> Q{Export Success?}
    Q -->|Yes| R[Download File]
    Q -->|No| S[Show Export Error]
    
    S --> T[Retry Export]
    T --> P
    R --> U[Export Complete]
    U --> V[Close Export Modal]
    V --> W[Return to Main View]
```

## 9. Error Handling User Flow

```mermaid
flowchart TD
    A[User Action] --> B[System Processing]
    B --> C{Operation Success?}
    
    C -->|Yes| D[Show Success Feedback]
    C -->|No| E[Determine Error Type]
    
    E --> F[Network Error]
    E --> G[Validation Error]
    E --> H[Permission Error]
    E --> I[Server Error]
    
    F --> J[Show Network Error Message]
    G --> K[Show Field Validation Errors]
    H --> L[Show Permission Denied]
    I --> M[Show Server Error + Fallback]
    
    J --> N[Offer Retry Option]
    K --> O[Highlight Invalid Fields]
    L --> P[Suggest Contact Admin]
    M --> Q[Load Mock Data]
    
    N --> R{User Retries?}
    O --> S[User Fixes Input]
    P --> T[User Acknowledges]
    Q --> U[Show Offline Mode]
    
    R -->|Yes| A
    R -->|No| V[User Cancels]
    S --> A
    T --> W[Return to Previous Page]
    U --> X[Continue with Limited Features]
    
    V --> Y[Return to Main View]
    W --> Y
    X --> Z[Offline Mode Active]
    Y --> AA[User Flow Complete]
    Z --> AA
    
    D --> AA
```

## 10. Mobile Responsive Flow

```mermaid
flowchart TD
    A[User Access on Mobile] --> B{Screen Size Check}
    B -->|Mobile| C[Load Mobile Layout]
    B -->|Tablet| D[Load Tablet Layout]
    B -->|Desktop| E[Load Desktop Layout]
    
    C --> F[Simplified Navigation]
    D --> G[Condensed Navigation]
    E --> H[Full Navigation]
    
    F --> I[Touch-Optimized Controls]
    G --> J[Hybrid Controls]
    H --> K[Mouse-Optimized Controls]
    
    I --> L[Swipe Gestures]
    J --> M[Touch + Click Support]
    K --> N[Hover Effects]
    
    L --> O[Mobile-First Forms]
    M --> P[Responsive Forms]
    N --> Q[Desktop Forms]
    
    O --> R[Single Column Layout]
    P --> S[Adaptive Layout]
    Q --> T[Multi-Column Layout]
    
    R --> U[Mobile Experience]
    S --> V[Tablet Experience]
    T --> W[Desktop Experience]
    
    U --> X[Touch Navigation]
    V --> Y[Hybrid Navigation]
    W --> Z[Full Navigation]
    
    X --> AA[Mobile Optimized]
    Y --> BB[Tablet Optimized]
    Z --> CC[Desktop Optimized]
```

## User Experience Principles

### 1. Progressive Disclosure
- **Dashboard**: Show key metrics first, details on demand
- **Forms**: Step-by-step for complex transactions
- **Reports**: Summary view with drill-down capability

### 2. Error Prevention
- **Real-time Validation**: Immediate feedback on form inputs
- **Balance Checks**: Prevent overdrafts before submission
- **Confirmation Dialogs**: For destructive actions

### 3. Accessibility
- **Keyboard Navigation**: Full keyboard support
- **Screen Reader**: ARIA labels and semantic HTML
- **Color Contrast**: WCAG 2.1 AA compliance
- **Focus Management**: Clear focus indicators

### 4. Performance Optimization
- **Lazy Loading**: Load data as needed
- **Caching**: Cache frequently accessed data
- **Optimistic Updates**: Update UI before API confirmation
- **Skeleton Loading**: Show content structure while loading

### 5. Offline Support
- **Service Worker**: Cache critical resources
- **Local Storage**: Store form data temporarily
- **Sync**: Queue actions for when online
- **Indicators**: Clear offline/online status
