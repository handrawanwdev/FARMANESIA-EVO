# FARMANESIA-EVO Customer and User Journeys

This document maps the key customer and user journeys through the FARMANESIA-EVO system, illustrating how different user personas interact with the system to accomplish their goals.

## User Personas

### Internal Users

1. **Super Admin (ADMIN)**
   - Full access to all system modules
   - Responsible for system configuration and management
   - Focus on monitoring overall system performance and analytics

2. **Manager (MANAGER)**
   - Access to business metrics and reports
   - Responsible for inventory management and purchasing decisions
   - Focus on business operations and efficiency

3. **Pharmacist (PHARMACIST)**
   - Primary focus on inventory management
   - Responsible for medication dispensing and product knowledge
   - Focus on stock levels, expiry tracking, and medication safety

4. **Cashier (CASHIER)**
   - Primary focus on point-of-sale transactions
   - Responsible for customer service at checkout
   - Focus on accurate and efficient sales processing

5. **Clinic Staff**
   - Focus on patient management and clinical workflows
   - Responsible for patient records and treatment plans
   - Focus on patient care and medical documentation

6. **Finance Staff**
   - Focus on financial management and reporting
   - Responsible for expense tracking and revenue reconciliation
   - Focus on financial health of the business

7. **Warehouse Staff**
   - Focus on inventory receiving and stock management
   - Responsible for stock organization and accuracy
   - Focus on efficient warehouse operations

### External Users

1. **Customers/Patients**
   - Primary users of pharmacy services
   - Focus on obtaining medications and health services
   - Varying levels of health literacy and tech comfort

2. **Suppliers**
   - Business partners providing inventory
   - Focus on order fulfillment and business relationship
   - Interact primarily through purchasing processes

3. **External Healthcare Providers**
   - Doctors or specialists referring patients
   - Focus on patient treatment coordination
   - Interact through prescription and referral workflows

## Role-Based Navigation Flows

The system directs users to different landing pages based on their roles:

```mermaid
graph TD
    Login[Login Page] --> Auth{Authentication}
    Auth -->|Super Admin| SuperAdmin[/admins/dashboard]
    Auth -->|Manager| Manager[/admin/dashboard]
    Auth -->|Pharmacist| Pharmacist[/inventory]
    Auth -->|Cashier| Cashier[/pos/kasir]
    Auth -->|Other Staff| Default[/dashboard]
    
    SuperAdmin --> AllModules[Access to All Modules]
    Manager --> BusinessOps[Business Operations]
    Pharmacist --> InventoryMgmt[Inventory Management]
    Cashier --> POSSystem[Point of Sale System]
    Default --> LimitedAccess[Role-Specific Access]
```

## Customer Journeys

### 1. Retail Customer Medication Purchase

```mermaid
journey
    title Retail Customer Medication Purchase Journey
    section Arrival
      Enter pharmacy: 5: Customer
      Greeted by staff: 4: Customer, Staff
    section Product Selection
      Browse shelves: 3: Customer
      Ask for assistance: 4: Customer, Pharmacist
      Pharmacist checks stock: 3: Pharmacist
      Receive product recommendations: 5: Customer, Pharmacist
    section Checkout
      Proceed to checkout: 4: Customer, Cashier
      Cashier scans products: 5: Cashier
      System checks inventory: 5: System
      System applies pricing rules: 5: System
      Customer pays: 4: Customer, Cashier
      Receipt generated: 5: System
    section Post-Purchase
      Medication counseling: 5: Customer, Pharmacist
      Exit pharmacy: 4: Customer
```

**System Touchpoints:**
1. **Inventory System**: Real-time stock verification
2. **POS System**: Product scanning, price calculation, discount application
3. **Customer Database**: Customer identification (optional)
4. **Transaction Database**: Sale recording
5. **Inventory Update**: Stock reduction
6. **Finance System**: Revenue recording

### 2. Clinic Patient Visit Flow

```mermaid
journey
    title Clinic Patient Visit Journey
    section Registration
      Patient arrives: 3: Patient
      Check-in at reception: 4: Patient, Reception
      Receptionist verifies appointment: 4: Reception
      Patient data entry/update: 3: Reception
    section Waiting
      Patient waits for doctor: 2: Patient
      Called by nurse: 4: Patient, Nurse
    section Consultation
      Initial assessment: 4: Patient, Nurse
      Doctor consultation: 5: Patient, Doctor
      Diagnosis entered in system: 5: Doctor
      Treatment plan created: 5: Doctor
    section Pharmacy
      Prescription sent to pharmacy: 5: System
      Pharmacist prepares medication: 4: Pharmacist
      Medication dispensing: 5: Patient, Pharmacist
    section Checkout
      Payment processing: 4: Patient, Cashier
      Receipt generated: 5: System
      Follow-up appointment scheduled: 4: Patient, Reception
```

**System Touchpoints:**
1. **Patient Registration**: Electronic health record access and update
2. **Appointment System**: Scheduling and tracking
3. **Clinical Documentation**: Diagnosis and treatment recording
4. **Prescription System**: Digital prescription creation
5. **Inventory System**: Medication availability check
6. **Billing System**: Service and medication charging
7. **POS System**: Payment processing
8. **Notification System**: Appointment reminders

### 3. Prescription Fulfillment Journey

```mermaid
journey
    title Prescription Fulfillment Journey
    section Receipt
      Customer submits prescription: 5: Customer
      Pharmacist enters prescription: 4: Pharmacist
      System validates prescription: 5: System
    section Processing
      Stock availability check: 3: System
      Product retrieval: 4: Pharmacist
      Prescription preparation: 5: Pharmacist
      Pharmacist verification: 5: Pharmacist
    section Dispensing
      Patient counseling: 5: Customer, Pharmacist
      Payment processing: 4: Customer, Cashier
      Receipt generation: 5: System
```

**System Touchpoints:**
1. **Prescription Management**: Entry and validation
2. **Inventory System**: Medication availability
3. **POS System**: Pricing and payment
4. **Patient Database**: Medication history and allergies
5. **Transaction Database**: Prescription record
6. **Finance System**: Revenue recording

## Staff User Journeys

### 1. Pharmacist Inventory Management Journey

```mermaid
journey
    title Pharmacist Inventory Management Journey
    section Morning Routine
      Log in to system: 5: Pharmacist
      Review expiry alerts: 4: Pharmacist
      Check low stock items: 4: Pharmacist
      Prioritize ordering needs: 3: Pharmacist
    section Inventory Tasks
      Process incoming shipments: 4: Pharmacist
      Update inventory records: 5: Pharmacist
      Perform spot checks: 3: Pharmacist
      Adjust inventory discrepancies: 4: Pharmacist
    section End of Day
      Review daily movements: 4: Pharmacist
      Generate inventory reports: 5: Pharmacist
      Plan next day priorities: 3: Pharmacist
      Log out: 5: Pharmacist
```

**System Touchpoints:**
1. **Inventory Dashboard**: Stock levels and alerts
2. **Expiry Tracking**: Near-expiry product identification
3. **Product Database**: Product details and locations
4. **Stock Movement**: Recording all stock changes
5. **Reporting Tools**: Inventory status reporting
6. **Purchasing Interface**: Reorder recommendation

### 2. Cashier Point of Sale Journey

```mermaid
journey
    title Cashier Point of Sale Journey
    section Shift Start
      Log in to POS system: 5: Cashier
      Verify float amount: 4: Cashier
      System opens shift: 5: System
    section Customer Transaction
      Greet customer: 4: Cashier, Customer
      Scan/enter products: 5: Cashier
      Apply discounts if applicable: 3: Cashier
      Process payment: 5: Cashier, Customer
      Generate receipt: 5: System
      Complete transaction: 4: Cashier, Customer
    section Administrative Tasks
      Process returns: 3: Cashier, Customer
      Handle void transactions: 2: Cashier
      Process special orders: 3: Cashier
    section Shift End
      Count cash drawer: 4: Cashier
      Generate shift report: 5: System
      Reconcile discrepancies: 3: Cashier
      Close shift: 5: Cashier, System
```

**System Touchpoints:**
1. **POS Login**: Authentication and shift initialization
2. **Transaction Processing**: Product entry and pricing
3. **Payment Handling**: Multiple payment methods
4. **Customer Management**: Customer identification and history
5. **Return Processing**: Credit and inventory updates
6. **Shift Management**: Opening, tracking, and closing
7. **Reporting**: Sales and shift summary reports

### 3. Manager Analytics and Reporting Journey

```mermaid
journey
    title Manager Analytics and Reporting Journey
    section Daily Review
      Log in to system: 5: Manager
      Review dashboard KPIs: 4: Manager
      Check sales performance: 5: Manager
      Monitor inventory alerts: 3: Manager
    section Analysis Tasks
      Generate sales reports: 4: Manager
      Analyze product performance: 4: Manager
      Review staff productivity: 3: Manager
      Identify business trends: 5: Manager
    section Action Planning
      Plan inventory adjustments: 4: Manager
      Create staff schedules: 3: Manager
      Adjust pricing strategies: 4: Manager
      Plan promotions: 4: Manager
    section Reporting
      Generate management reports: 5: Manager
      Export data for stakeholders: 4: Manager
      Document action plans: 3: Manager
      Log out: 5: Manager
```

**System Touchpoints:**
1. **Executive Dashboard**: Business KPIs and metrics
2. **Analytics Tools**: Data visualization and analysis
3. **Inventory Management**: Stock level oversight
4. **HR Module**: Staff performance tracking
5. **Finance Module**: Revenue and expense analysis
6. **Reporting Tools**: Custom report generation
7. **Marketing Tools**: Promotion planning

## Back-Office Processes

### 1. Purchasing and Receiving Journey

```mermaid
journey
    title Purchasing and Receiving Journey
    section Purchasing
      Review inventory levels: 4: Manager
      Create purchase order: 5: Manager
      Send to suppliers: 4: System
      Receive order confirmation: 3: System
    section Approval Process
      Budget verification: 3: Finance
      Manager approval: 4: Manager
      Purchase confirmation: 5: System
    section Receiving
      Receive goods: 4: Warehouse
      Inspect shipment: 3: Warehouse
      Compare with PO: 5: Warehouse
      Enter received items: 4: Warehouse
      Update inventory: 5: System
    section Payment
      Receive invoice: 3: Finance
      Match with PO and receipt: 4: Finance
      Process payment: 5: Finance
      Record transaction: 5: System
```

**System Touchpoints:**
1. **Inventory System**: Stock level monitoring
2. **Purchasing Module**: PO creation and tracking
3. **Supplier Management**: Vendor communications
4. **Approval Workflow**: Multi-level approval process
5. **Receiving Module**: Goods receipt recording
6. **Inventory Update**: Stock addition processing
7. **Finance System**: Invoice matching and payment

### 2. Financial Reconciliation Journey

```mermaid
journey
    title Financial Reconciliation Journey
    section Daily Process
      Collect sales data: 5: Finance
      Review transaction records: 4: Finance
      Verify payment methods: 4: Finance
      Match with bank deposits: 3: Finance
    section Periodic Tasks
      Generate financial reports: 5: Finance
      Analyze revenue streams: 4: Finance
      Review expenses: 4: Finance
      Calculate profit margins: 5: Finance
    section Reconciliation
      Identify discrepancies: 3: Finance
      Research issues: 2: Finance
      Make adjustments: 4: Finance
      Finalize accounts: 5: Finance
    section Reporting
      Generate management statements: 5: Finance
      Prepare tax documentation: 4: Finance
      Archive records: 3: Finance
      System backup: 5: System
```

**System Touchpoints:**
1. **Finance Module**: Transaction recording and tracking
2. **POS Data**: Sales and payment information
3. **Expense Tracking**: Cost management and categorization
4. **Reporting Tools**: Financial statement generation
5. **Banking Integration**: Payment reconciliation
6. **Tax Calculation**: Regulatory compliance support

## Cross-Module User Flows

### 1. Product Lifecycle Journey

```mermaid
graph TD
    A[Product Creation] -->|Manager/Pharmacist| B[Purchasing]
    B -->|Warehouse Staff| C[Receiving]
    C -->|System| D[Inventory Update]
    D -->|Pharmacist| E[Shelf Stocking]
    E -->|Cashier| F[Point of Sale]
    F -->|System| G[Inventory Reduction]
    G -->|Manager| H[Sales Analysis]
    H -->|Manager/Pharmacist| I[Reordering]
    
    D -->|System| J[Expiry Tracking]
    J -->|Pharmacist| K[Expiry Management]
    K -->|System| L[Stock Adjustment]
    
    F -->|System| M[Revenue Recording]
    M -->|Finance| N[Financial Reporting]
```

### 2. End-to-End Patient Care Journey

```mermaid
graph TD
    A[Patient Registration] -->|Reception| B[Appointment Scheduling]
    B -->|Clinic Staff| C[Initial Assessment]
    C -->|Doctor| D[Consultation & Diagnosis]
    D -->|Doctor| E[Treatment Planning]
    E -->|System| F[Prescription Generation]
    F -->|Pharmacist| G[Medication Dispensing]
    G -->|Cashier| H[Payment Processing]
    H -->|Reception| I[Follow-up Scheduling]
    
    D -->|System| J[Medical Record Update]
    J -->|System| K[Patient History]
    K -->|Doctor| D
    
    H -->|System| L[Billing]
    L -->|Finance| M[Revenue Recording]
    M -->|System| N[Financial Reporting]
```

### 3. Inventory Control Journey

```mermaid
graph TD
    A[Inventory Planning] -->|Manager| B[Stock Level Setting]
    B -->|System| C[Automatic Monitoring]
    C -->|System| D{Stock Status}
    D -->|Low Stock| E[Purchase Recommendation]
    D -->|Adequate| F[Regular Monitoring]
    D -->|Excess| G[Promotion Recommendation]
    
    E -->|Manager| H[Purchase Order Creation]
    H -->|System| I[Order Processing]
    I -->|Warehouse| J[Goods Receipt]
    J -->|System| K[Inventory Update]
    
    K -->|System| L[Expiry Tracking]
    L -->|System| M{Expiry Status}
    M -->|Near Expiry| N[Expiry Alert]
    N -->|Pharmacist| O[Action Plan]
    O -->|System| P[Stock Adjustment]
```

## System Navigation Maps

### Pharmacist Navigation Map

```mermaid
graph TD
    Login -->|Authentication| Inventory["/inventory"]
    Inventory --> Products[Product Management]
    Inventory --> StockOpname[Stock Opname]
    Inventory --> Expiry[Expiry Tracking]
    Inventory --> Reports[Inventory Reports]
    Inventory --> Receiving[Receiving]
    Inventory --> Adjustments[Stock Adjustments]
    Inventory --> StockGraphs[Stock Graphs]
    
    Products --> ProductList[Product List]
    Products --> ProductDetail[Product Detail]
    Products --> ProductEdit[Edit Product]
    Products --> ProductCreate[Create Product]
    
    StockOpname --> SOSchedule[Schedule SO]
    StockOpname --> SOExecute[Execute SO]
    StockOpname --> SOHistory[SO History]
    
    Expiry --> ExpiryCalendar[Expiry Calendar]
    Expiry --> ExpiryList[Expiry List]
    Expiry --> ExpiryAction[Action Plan]
    
    Reports --> DailyReport[Daily Report]
    Reports --> MovementReport[Movement Report]
    Reports --> ValueReport[Stock Value Report]
```

### POS/Cashier Navigation Map

```mermaid
graph TD
    Login -->|Authentication| POS["/pos/kasir"]
    POS --> NewTransaction[New Transaction]
    POS --> PendingTransaction[Pending Transactions]
    POS --> HistoryTransaction[Transaction History]
    POS --> EndShift[End Shift]
    
    NewTransaction --> ProductSearch[Product Search]
    NewTransaction --> CustomerSelect[Customer Selection]
    NewTransaction --> CartManagement[Cart Management]
    NewTransaction --> Payment[Payment Processing]
    NewTransaction --> Receipt[Receipt Generation]
    
    ProductSearch --> Barcode[Barcode Scan]
    ProductSearch --> Manual[Manual Search]
    ProductSearch --> Category[Category Browse]
    
    Payment --> Cash[Cash Payment]
    Payment --> Card[Card Payment]
    Payment --> Digital[Digital Payment]
    Payment --> Mixed[Mixed Payment]
    
    HistoryTransaction --> Search[Search Transactions]
    HistoryTransaction --> Void[Void Transaction]
    HistoryTransaction --> Return[Process Return]
    HistoryTransaction --> Reprint[Reprint Receipt]
```

### Manager Navigation Map

```mermaid
graph TD
    Login -->|Authentication| AdminDash["/admin/dashboard"]
    AdminDash --> Analytics[Business Analytics]
    AdminDash --> Staff[Staff Management]
    AdminDash --> Finance[Financial Reports]
    AdminDash --> Inventory[Inventory Overview]
    AdminDash --> Purchasing[Purchasing]
    AdminDash --> Settings[System Settings]
    
    Analytics --> SalesAnalytics[Sales Analytics]
    Analytics --> ProductPerformance[Product Performance]
    Analytics --> CustomerInsights[Customer Insights]
    
    Staff --> StaffList[Staff List]
    Staff --> Performance[Performance Metrics]
    Staff --> Scheduling[Staff Scheduling]
    
    Finance --> ProfitLoss[Profit & Loss]
    Finance --> Expenses[Expense Tracking]
    Finance --> Revenue[Revenue Analysis]
    
    Purchasing --> SupplierManagement[Supplier Management]
    Purchasing --> PurchaseOrders[Purchase Orders]
    Purchasing --> ApprovalFlow[Approval Workflow]
```

## Mobile Application User Journeys

For staff using the mobile application version:

### Inventory Checking Journey

```mermaid
journey
    title Mobile Inventory Checking Journey
    section Authentication
      Open mobile app: 5: Staff
      Log in with credentials: 4: Staff
    section Inventory Check
      Scan product barcode: 5: Staff
      View product details: 5: Staff
      Check stock levels: 4: Staff
      View expiry information: 4: Staff
    section Stock Adjustment
      Enter count quantity: 3: Staff
      Submit adjustment: 4: Staff
      Confirm changes: 5: Staff
    section Completion
      Review adjustment history: 3: Staff
      Generate mini-report: 4: Staff
      Log out: 5: Staff
```

**System Touchpoints:**
1. **Mobile Authentication**: Secure login process
2. **Barcode Scanning**: Camera integration
3. **Product Database**: Real-time access
4. **Inventory Adjustment**: On-the-go stock updates
5. **Reporting**: Mobile-optimized mini-reports

## Customer Digital Touchpoints

For customers using digital services:

### Online Prescription Refill Journey

```mermaid
journey
    title Online Prescription Refill Journey
    section Login
      Access patient portal: 4: Customer
      Log in with credentials: 3: Customer
    section Prescription Management
      View prescription history: 5: Customer
      Select prescription to refill: 5: Customer
      Confirm refill request: 4: Customer
    section Pickup Options
      Select pickup method: 3: Customer
      Schedule pickup time: 4: Customer
      Receive confirmation: 5: System
    section Fulfillment
      Receive ready notification: 4: System
      Pick up medication: 3: Customer
      Complete payment: 4: Customer
```

**System Touchpoints:**
1. **Patient Portal**: Secure online access
2. **Prescription Database**: Patient medication history
3. **Scheduling System**: Pickup time management
4. **Notification System**: Status updates
5. **POS Integration**: Payment and checkout

## Integration Points and Data Flows

The following diagram illustrates how user journeys connect with system components:

```mermaid
graph TD
    subgraph "User Interfaces"
        Web[Web Application]
        Mobile[Mobile App]
        POS[POS System]
    end
    
    subgraph "Frontend Modules"
        Inventory[Inventory Module]
        POSModule[POS Module]
        Finance[Finance Module]
        Clinic[Clinic Module]
        Admin[Admin Module]
    end
    
    subgraph "Backend Services"
        API[API Gateway]
        Auth[Auth Service]
        InvSvc[Inventory Service]
        POSSvc[POS Service]
        FinSvc[Finance Service]
        CustSvc[Customer Service]
    end
    
    subgraph "Data Storage"
        Postgres[PostgreSQL]
        MySQL[MySQL]
        Redis[Redis Cache]
    end
    
    Web --> Inventory
    Web --> POSModule
    Web --> Finance
    Web --> Clinic
    Web --> Admin
    
    Mobile --> Inventory
    Mobile --> POSModule
    
    POS --> POSModule
    
    Inventory --> API
    POSModule --> API
    Finance --> API
    Clinic --> API
    Admin --> API
    
    API --> Auth
    API --> InvSvc
    API --> POSSvc
    API --> FinSvc
    API --> CustSvc
    
    Auth --> Postgres
    InvSvc --> Postgres
    POSSvc --> Postgres
    CustSvc --> Postgres
    FinSvc --> MySQL
    
    InvSvc --> Redis
    POSSvc --> Redis
    API --> Redis
```

## Journey Optimization Considerations

1. **Pain Points**
   - Waiting times during busy periods
   - Complex prescription processing
   - Multiple steps in receiving workflow
   - Manual reconciliation tasks

2. **Optimization Opportunities**
   - Streamlined checkout process
   - Improved mobile scanning capabilities
   - Enhanced notification systems
   - Automated approval workflows
   - Integrated communication between modules

3. **Cross-Journey Metrics**
   - Average transaction time
   - Customer wait time
   - Staff task completion time
   - Error rates and corrections
   - Customer satisfaction scores
