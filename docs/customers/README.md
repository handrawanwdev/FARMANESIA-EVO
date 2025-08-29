# Customers Module Documentation

## 👥 Customer Relationship Management System

Comprehensive documentation for the FARMANESIA-EVO Customer Management module.

## 📋 Table of Contents

1. [System Architecture](#system-architecture)
2. [Product Requirements Document (PRD)](#product-requirements-document)
3. [Business Requirements Document (BRD)](#business-requirements-document)
4. [Entity Relationship Diagram (ERD)](#entity-relationship-diagram)
5. [System Flow Diagrams](#system-flow-diagrams)
6. [API Documentation](#api-documentation)
7. [Database Structure](#database-structure)
8. [User Guide](#user-guide)
9. [Technical Implementation](#technical-implementation)

## System Architecture

### Overview
The Customers module manages comprehensive customer relationships, loyalty programs, prescription history, and healthcare data integration. It serves as the central hub for patient information in pharmacy and clinic operations.

### Key Components
- **Customer Profiles**: Complete patient demographics and contact information
- **Prescription History**: Comprehensive medication and treatment records
- **Loyalty Program**: Points-based rewards and membership tiers
- **Health Records**: Medical history and clinical data integration
- **Communication Hub**: Automated notifications and appointment reminders

### Technology Stack
```
Frontend:
├── Next.js 13+ (React Framework)
├── TypeScript (Type Safety)
├── Tailwind CSS (Red-Orange Theme)
├── Shadcn/UI (Component Library)
├── React Charts (Customer Analytics)
└── React Icons (Icon System)

Backend:
├── Next.js API Routes
├── Sequelize ORM
├── PostgreSQL Database
├── NextAuth.js (Authentication)
├── Winston Logger
└── Redis Cache

Integration:
├── POS Integration (Transaction History)
├── Clinic Integration (Medical Records)
├── Inventory Integration (Prescription Tracking)
├── Finance Integration (Payment History)
└── Notification Integration (SMS/Email)
```

## Product Requirements Document

### Product Vision
Create a comprehensive customer relationship management system that enhances patient care through detailed health records, improves customer retention via loyalty programs, and provides actionable insights for personalized healthcare services.

### Core Features

#### 1. Customer Profile Management
- **Demographics**: Complete patient information and contact details
- **Health Profile**: Medical conditions, allergies, and health preferences
- **Insurance**: Insurance provider information and coverage details
- **Emergency Contacts**: Family and emergency contact information
- **Preferences**: Communication preferences and service settings

#### 2. Prescription Management
- **Prescription History**: Complete medication history and dosage tracking
- **Refill Management**: Automatic refill reminders and scheduling
- **Drug Interactions**: Real-time interaction checking and alerts
- **Compliance Tracking**: Medication adherence monitoring
- **Doctor Integration**: Prescription validation and approval workflows

#### 3. Loyalty Program
- **Points System**: Earn points on purchases and referrals
- **Tier Management**: Bronze, Silver, Gold, Platinum membership levels
- **Rewards Catalog**: Redeemable rewards and benefits
- **Special Offers**: Personalized promotions and discounts
- **Birthday Programs**: Special birthday rewards and recognition

#### 4. Health Records Integration
- **Medical History**: Comprehensive health record management
- **Lab Results**: Integration with laboratory test results
- **Vital Signs**: Blood pressure, weight, and health metrics tracking
- **Appointment History**: Complete visit and consultation records
- **Care Plans**: Personalized treatment and care planning

#### 5. Communication & Notifications
- **Automated Reminders**: Prescription refill and appointment reminders
- **Health Alerts**: Medication interaction and health warnings
- **Promotional Messages**: Targeted marketing and health tips
- **Emergency Notifications**: Critical health alerts and recalls
- **Multi-channel**: SMS, email, and in-app notifications

### User Stories

#### Pharmacy Staff User Stories
```
As pharmacy staff, I want to:
- Quickly access customer prescription history
- Check for drug interactions and allergies
- Process loyalty points and rewards
- Schedule prescription refills
- Update customer contact information
- Send medication reminders to customers
```

#### Customer/Patient User Stories
```
As a customer/patient, I want to:
- View my prescription history and refill dates
- Receive reminders for medication refills
- Earn and redeem loyalty points
- Update my health information and preferences
- Receive personalized health recommendations
- Access my lab results and health records
```

#### Healthcare Provider User Stories
```
As a healthcare provider, I want to:
- Access comprehensive patient health records
- Review medication history and compliance
- Prescribe medications with interaction checking
- Monitor patient health metrics and progress
- Communicate with patients about their care
- Generate health reports and analytics
```

## Business Requirements Document

### Business Objectives
1. **Customer Retention**: Increase customer retention by 25% through loyalty programs
2. **Health Outcomes**: Improve medication compliance by 30% through reminders
3. **Revenue Growth**: Increase average transaction value by 20% via personalized offers
4. **Operational Efficiency**: Reduce prescription processing time by 40%
5. **Data Quality**: Maintain 95% accuracy in customer health records

### Functional Requirements

#### Core Customer Operations
- Complete customer profile creation and management
- Prescription history tracking with drug interaction checking
- Loyalty points earning, tracking, and redemption system
- Health records integration with clinic and lab systems
- Multi-channel communication and notification system

#### Integration Requirements
- Real-time integration with POS for transaction tracking
- Clinic system integration for medical records
- Insurance system integration for coverage verification
- Laboratory system integration for test results
- Pharmacy management system integration

#### Reporting and Analytics
- Customer behavior analytics and segmentation
- Prescription adherence and compliance reporting
- Loyalty program performance metrics
- Health outcome tracking and reporting

### Non-Functional Requirements

#### Performance
- Customer lookup: < 1 second
- Prescription history loading: < 2 seconds
- Loyalty points calculation: < 1 second
- Health record access: < 3 seconds

#### Scalability
- Support for 100,000+ active customers
- Handle 10,000+ daily prescription transactions
- Process 50,000+ loyalty point transactions per day
- Multi-location customer data synchronization

#### Security & Privacy
- HIPAA-compliant health data protection
- Encrypted storage of sensitive medical information
- Role-based access control for health records
- Audit trails for all customer data access

## Entity Relationship Diagram

```mermaid
erDiagram
    CUSTOMERS {
        string id PK
        string tenantId FK
        string customerNumber
        string firstName
        string lastName
        date dateOfBirth
        string gender
        string phone
        string email
        text address
        string insuranceProvider
        string insuranceNumber
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }
    
    CUSTOMER_HEALTH_PROFILES {
        string id PK
        string customerId FK
        text allergies
        text medicalConditions
        text currentMedications
        string bloodType
        decimal height
        decimal weight
        text emergencyContact
        string emergencyPhone
        datetime lastUpdated
    }
    
    PRESCRIPTIONS {
        string id PK
        string tenantId FK
        string customerId FK
        string prescriptionNumber
        string doctorId FK
        string productId FK
        string medication
        string dosage
        string frequency
        integer quantity
        integer refillsRemaining
        date prescribedDate
        date expiryDate
        string status
        text instructions
        datetime createdAt
    }
    
    PRESCRIPTION_REFILLS {
        string id PK
        string prescriptionId FK
        string processedBy FK
        date refillDate
        integer quantityDispensed
        decimal amount
        string paymentMethod
        text notes
        datetime createdAt
    }
    
    LOYALTY_ACCOUNTS {
        string id PK
        string customerId FK
        string membershipNumber
        string tier
        integer totalPoints
        integer availablePoints
        integer lifetimePoints
        decimal lifetimeSpend
        date joinDate
        date lastActivity
        boolean isActive
    }
    
    LOYALTY_TRANSACTIONS {
        string id PK
        string loyaltyAccountId FK
        string transactionId FK
        string type
        integer pointsEarned
        integer pointsRedeemed
        decimal transactionAmount
        string description
        datetime createdAt
    }
    
    CUSTOMER_COMMUNICATIONS {
        string id PK
        string customerId FK
        string type
        string channel
        string subject
        text message
        string status
        datetime sentAt
        datetime readAt
        datetime createdAt
    }
    
    HEALTH_METRICS {
        string id PK
        string customerId FK
        string metricType
        decimal value
        string unit
        date recordedDate
        string recordedBy FK
        text notes
        datetime createdAt
    }

    CUSTOMERS ||--o{ CUSTOMER_HEALTH_PROFILES : has
    CUSTOMERS ||--o{ PRESCRIPTIONS : receives
    CUSTOMERS ||--o{ LOYALTY_ACCOUNTS : has
    PRESCRIPTIONS ||--o{ PRESCRIPTION_REFILLS : has
    LOYALTY_ACCOUNTS ||--o{ LOYALTY_TRANSACTIONS : tracks
    CUSTOMERS ||--o{ CUSTOMER_COMMUNICATIONS : receives
    CUSTOMERS ||--o{ HEALTH_METRICS : has
```

## System Flow Diagrams

### Customer Registration Flow

```mermaid
flowchart TD
    A[New Customer Visit] --> B[Collect Basic Information]
    B --> C[Verify Identity]
    C --> D[Create Customer Profile]
    D --> E[Health Profile Setup]
    E --> F[Insurance Verification]
    F --> G[Loyalty Program Enrollment]
    G --> H[Generate Customer Number]
    H --> I[Send Welcome Message]
    I --> J[Profile Complete]
```

### Prescription Processing Flow

```mermaid
flowchart TD
    A[Prescription Received] --> B[Verify Customer Identity]
    B --> C[Check Prescription Validity]
    C --> D[Drug Interaction Check]
    D --> E{Interactions Found?}
    E -->|Yes| F[Alert Pharmacist]
    E -->|No| G[Check Insurance Coverage]
    F --> H[Consult with Doctor]
    H --> G
    G --> I[Calculate Pricing]
    I --> J[Process Payment]
    J --> K[Dispense Medication]
    K --> L[Update Prescription Record]
    L --> M[Award Loyalty Points]
    M --> N[Schedule Refill Reminder]
```

### Loyalty Points Flow

```mermaid
sequenceDiagram
    participant C as Customer
    participant P as POS System
    participant L as Loyalty Service
    participant N as Notification Service
    
    C->>P: Make Purchase
    P->>L: Calculate Points Earned
    L->>L: Apply Tier Multipliers
    L->>L: Update Point Balance
    L->>P: Return Points Earned
    P->>C: Display Points Earned
    
    alt Tier Upgrade
        L->>N: Send Tier Upgrade Notification
        N->>C: Congratulations Message
    end
    
    alt Special Offers Available
        L->>N: Check Personalized Offers
        N->>C: Send Targeted Promotions
    end
```

## API Documentation

### Core Endpoints

#### Customer Management

**POST /api/customers**
```typescript
// Create new customer
Request: {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  phone: string;
  email: string;
  address: string;
  insuranceProvider?: string;
  insuranceNumber?: string;
  healthProfile?: {
    allergies?: string;
    medicalConditions?: string;
    emergencyContact?: string;
    emergencyPhone?: string;
  };
}

Response: {
  success: boolean;
  data: {
    id: string;
    customerNumber: string;
    firstName: string;
    lastName: string;
    loyaltyAccount: {
      membershipNumber: string;
      tier: string;
      totalPoints: number;
    };
  };
}
```

**GET /api/customers/search**
```typescript
// Search customers
Query Parameters: {
  q?: string;           // Search term
  phone?: string;       // Phone number
  email?: string;       // Email address
  customerNumber?: string;
  page?: number;
  limit?: number;
}

Response: {
  success: boolean;
  data: Customer[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
```

**GET /api/customers/[id]/profile**
```typescript
// Get complete customer profile
Response: {
  success: boolean;
  data: {
    customer: Customer;
    healthProfile: CustomerHealthProfile;
    loyaltyAccount: LoyaltyAccount;
    recentPrescriptions: Prescription[];
    recentTransactions: Transaction[];
    healthMetrics: HealthMetric[];
  };
}
```

#### Prescription Management

**POST /api/customers/[id]/prescriptions**
```typescript
// Add new prescription
Request: {
  prescriptionNumber: string;
  doctorId: string;
  medication: string;
  dosage: string;
  frequency: string;
  quantity: number;
  refillsRemaining: number;
  expiryDate: string;
  instructions?: string;
}

Response: {
  success: boolean;
  data: {
    id: string;
    prescriptionNumber: string;
    status: string;
    nextRefillDate: string;
  };
}
```

**POST /api/prescriptions/[id]/refill**
```typescript
// Process prescription refill
Request: {
  quantityDispensed: number;
  amount: number;
  paymentMethod: string;
  notes?: string;
}

Response: {
  success: boolean;
  data: {
    refillId: string;
    refillsRemaining: number;
    nextRefillDate: string;
    loyaltyPointsEarned: number;
  };
}
```

**GET /api/prescriptions/interactions**
```typescript
// Check drug interactions
Query Parameters: {
  medications: string[];  // Array of medication names
  customerId: string;
}

Response: {
  success: boolean;
  data: {
    interactions: Array<{
      medication1: string;
      medication2: string;
      severity: 'minor' | 'moderate' | 'major';
      description: string;
      recommendation: string;
    }>;
    allergies: Array<{
      medication: string;
      allergen: string;
      reaction: string;
    }>;
  };
}
```

#### Loyalty Program

**GET /api/customers/[id]/loyalty**
```typescript
// Get loyalty account details
Response: {
  success: boolean;
  data: {
    membershipNumber: string;
    tier: string;
    totalPoints: number;
    availablePoints: number;
    lifetimePoints: number;
    lifetimeSpend: number;
    tierBenefits: string[];
    pointsToNextTier: number;
    recentTransactions: LoyaltyTransaction[];
  };
}
```

**POST /api/loyalty/redeem**
```typescript
// Redeem loyalty points
Request: {
  customerId: string;
  pointsToRedeem: number;
  rewardId: string;
  transactionId?: string;
}

Response: {
  success: boolean;
  data: {
    redemptionId: string;
    pointsRedeemed: number;
    remainingPoints: number;
    rewardDescription: string;
  };
}
```

#### Health Records

**POST /api/customers/[id]/health-metrics**
```typescript
// Record health metrics
Request: {
  metricType: string;
  value: number;
  unit: string;
  recordedDate: string;
  notes?: string;
}

Response: {
  success: boolean;
  data: {
    id: string;
    metricType: string;
    value: number;
    trend: 'improving' | 'stable' | 'declining';
  };
}
```

**GET /api/customers/[id]/health-summary**
```typescript
// Get health summary
Response: {
  success: boolean;
  data: {
    currentMedications: Prescription[];
    recentMetrics: HealthMetric[];
    upcomingRefills: Prescription[];
    healthAlerts: Array<{
      type: string;
      message: string;
      severity: string;
    }>;
    complianceScore: number;
  };
}
```

## Database Structure

### Core Tables

#### customers
```sql
CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    customer_number VARCHAR(20) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    date_of_birth DATE,
    gender VARCHAR(10),
    phone VARCHAR(20),
    email VARCHAR(255),
    address TEXT,
    insurance_provider VARCHAR(100),
    insurance_number VARCHAR(50),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES tenants(id)
);

-- Indexes
CREATE INDEX idx_customers_tenant ON customers(tenant_id);
CREATE INDEX idx_customers_phone ON customers(phone);
CREATE INDEX idx_customers_email ON customers(email);
CREATE INDEX idx_customers_number ON customers(customer_number);
CREATE INDEX idx_customers_name ON customers(first_name, last_name);
```

#### prescriptions
```sql
CREATE TABLE prescriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    customer_id UUID NOT NULL,
    prescription_number VARCHAR(50) UNIQUE NOT NULL,
    doctor_id UUID,
    product_id UUID,
    medication VARCHAR(255) NOT NULL,
    dosage VARCHAR(100),
    frequency VARCHAR(100),
    quantity INTEGER NOT NULL,
    refills_remaining INTEGER DEFAULT 0,
    prescribed_date DATE NOT NULL,
    expiry_date DATE,
    status VARCHAR(20) DEFAULT 'active',
    instructions TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (customer_id) REFERENCES customers(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Indexes
CREATE INDEX idx_prescriptions_tenant ON prescriptions(tenant_id);
CREATE INDEX idx_prescriptions_customer ON prescriptions(customer_id);
CREATE INDEX idx_prescriptions_status ON prescriptions(status);
CREATE INDEX idx_prescriptions_expiry ON prescriptions(expiry_date);
```

#### loyalty_accounts
```sql
CREATE TABLE loyalty_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID UNIQUE NOT NULL,
    membership_number VARCHAR(20) UNIQUE NOT NULL,
    tier VARCHAR(20) DEFAULT 'bronze',
    total_points INTEGER DEFAULT 0,
    available_points INTEGER DEFAULT 0,
    lifetime_points INTEGER DEFAULT 0,
    lifetime_spend DECIMAL(15,2) DEFAULT 0,
    join_date DATE DEFAULT CURRENT_DATE,
    last_activity TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    
    FOREIGN KEY (customer_id) REFERENCES customers(id)
);

-- Indexes
CREATE INDEX idx_loyalty_accounts_customer ON loyalty_accounts(customer_id);
CREATE INDEX idx_loyalty_accounts_tier ON loyalty_accounts(tier);
CREATE INDEX idx_loyalty_accounts_membership ON loyalty_accounts(membership_number);
```

### Key Queries

#### Customer Search
```sql
SELECT 
    c.id,
    c.customer_number,
    c.first_name,
    c.last_name,
    c.phone,
    c.email,
    la.tier,
    la.available_points,
    COUNT(p.id) as active_prescriptions
FROM customers c
LEFT JOIN loyalty_accounts la ON c.id = la.customer_id
LEFT JOIN prescriptions p ON c.id = p.customer_id AND p.status = 'active'
WHERE c.tenant_id = ?
    AND c.is_active = true
    AND (
        c.first_name ILIKE ? OR 
        c.last_name ILIKE ? OR 
        c.phone LIKE ? OR 
        c.customer_number = ?
    )
GROUP BY c.id, la.tier, la.available_points
ORDER BY c.last_name, c.first_name
LIMIT ? OFFSET ?;
```

#### Prescription History
```sql
SELECT 
    p.id,
    p.prescription_number,
    p.medication,
    p.dosage,
    p.quantity,
    p.refills_remaining,
    p.prescribed_date,
    p.expiry_date,
    p.status,
    COUNT(pr.id) as refill_count,
    MAX(pr.refill_date) as last_refill_date
FROM prescriptions p
LEFT JOIN prescription_refills pr ON p.id = pr.prescription_id
WHERE p.customer_id = ?
    AND p.tenant_id = ?
GROUP BY p.id
ORDER BY p.prescribed_date DESC;
```

#### Loyalty Points Summary
```sql
SELECT 
    la.membership_number,
    la.tier,
    la.total_points,
    la.available_points,
    la.lifetime_spend,
    COUNT(CASE WHEN lt.type = 'earned' AND lt.created_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as points_earned_30d,
    COUNT(CASE WHEN lt.type = 'redeemed' AND lt.created_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as points_redeemed_30d
FROM loyalty_accounts la
LEFT JOIN loyalty_transactions lt ON la.id = lt.loyalty_account_id
WHERE la.customer_id = ?
GROUP BY la.id;
```

## User Guide

### Getting Started

#### 1. Accessing Customer Module
1. Navigate to `/customers` in your browser
2. Login with appropriate customer service permissions
3. The customer dashboard displays key metrics

#### 2. Customer Registration

**Step 1: Basic Information**
1. Click "Add New Customer"
2. Enter personal details (name, DOB, contact info)
3. Verify identity with ID document
4. Add address and insurance information

**Step 2: Health Profile**
1. Record known allergies and medical conditions
2. Add emergency contact information
3. Note current medications and dosages
4. Set communication preferences

**Step 3: Loyalty Enrollment**
1. Explain loyalty program benefits
2. Generate membership number
3. Set initial tier (Bronze)
4. Provide loyalty card or app access

#### 3. Prescription Management

**Adding New Prescriptions**
1. Scan or enter prescription details
2. Verify doctor and medication information
3. Check for drug interactions and allergies
4. Set refill schedule and reminders
5. Process initial fill and payment

**Processing Refills**
1. Locate customer and prescription
2. Verify refill eligibility
3. Check remaining refills
4. Process payment and dispense
5. Update refill record and schedule next reminder

#### 4. Loyalty Program Management

**Points Earning**
- Automatic points on purchases
- Bonus points for referrals
- Special promotion points
- Birthday bonus points

**Points Redemption**
1. Check available points balance
2. Browse rewards catalog
3. Select desired reward
4. Process redemption
5. Update points balance

#### 5. Health Records Management

**Recording Health Metrics**
1. Select metric type (BP, weight, etc.)
2. Enter measured value and unit
3. Add date and time of measurement
4. Include any relevant notes
5. Track trends over time

**Medication Compliance**
1. Monitor refill patterns
2. Send adherence reminders
3. Track missed doses
4. Generate compliance reports
5. Coordinate with healthcare providers

### Advanced Features

#### Customer Analytics
- Purchase behavior analysis
- Prescription adherence tracking
- Loyalty program engagement
- Health outcome monitoring
- Personalized recommendations

#### Communication Management
- Automated prescription reminders
- Health alerts and notifications
- Promotional messaging
- Appointment confirmations
- Emergency communications

#### Integration Features
- POS system integration for transactions
- Clinic system for medical records
- Insurance verification systems
- Laboratory result integration
- Pharmacy management systems

### Troubleshooting

#### Common Issues

**Customer Not Found**
- Verify spelling of name or phone number
- Check if customer number is correct
- Search by alternative contact information
- Check if customer is marked inactive

**Prescription Issues**
- Verify prescription number and doctor
- Check expiry dates and refill limits
- Confirm insurance coverage
- Review drug interaction warnings

**Loyalty Points Problems**
- Verify transaction was processed
- Check points calculation rules
- Review tier qualification requirements
- Confirm redemption eligibility

## Technical Implementation

### Frontend Architecture

#### Component Structure
```
/modules/customers/
├── components/
│   ├── CustomerDashboard.tsx     # Main dashboard
│   ├── CustomerProfile.tsx       # Profile management
│   ├── PrescriptionManager.tsx   # Prescription handling
│   ├── LoyaltyProgram.tsx        # Loyalty features
│   ├── HealthRecords.tsx         # Health data
│   └── CustomerAnalytics.tsx     # Analytics dashboard
├── hooks/
│   ├── useCustomers.ts           # Customer data management
│   ├── usePrescriptions.ts       # Prescription operations
│   ├── useLoyalty.ts             # Loyalty operations
│   └── useHealthRecords.ts       # Health data operations
├── services/
│   ├── customer-api.ts           # API communication
│   ├── prescription-service.ts   # Prescription logic
│   ├── loyalty-service.ts        # Loyalty calculations
│   └── health-service.ts         # Health data management
└── types/
    └── customer-types.ts         # TypeScript definitions
```

### Backend Implementation

#### Sequelize Adapters
```typescript
// customer-adapter.ts
export class CustomerAdapter {
  static async createCustomer(customerData: CustomerInput) {
    const transaction = await sequelize.transaction();
    
    try {
      // Generate customer number
      const customerNumber = await this.generateCustomerNumber();
      
      // Create customer
      const customer = await Customer.create({
        ...customerData,
        customerNumber
      }, { transaction });
      
      // Create loyalty account
      const loyaltyAccount = await LoyaltyAccount.create({
        customerId: customer.id,
        membershipNumber: await this.generateMembershipNumber(),
        tier: 'bronze'
      }, { transaction });
      
      // Create health profile if provided
      if (customerData.healthProfile) {
        await CustomerHealthProfile.create({
          customerId: customer.id,
          ...customerData.healthProfile
        }, { transaction });
      }
      
      await transaction.commit();
      return { customer, loyaltyAccount };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
  
  static async processPrescriptionRefill(refillData: RefillInput) {
    const transaction = await sequelize.transaction();
    
    try {
      // Create refill record
      const refill = await PrescriptionRefill.create(refillData, { transaction });
      
      // Update prescription refills remaining
      await Prescription.decrement('refillsRemaining', {
        where: { id: refillData.prescriptionId },
        transaction
      });
      
      // Award loyalty points
      const pointsEarned = await LoyaltyService.calculatePoints(
        refillData.amount,
        refillData.customerId
      );
      
      await LoyaltyService.awardPoints(
        refillData.customerId,
        pointsEarned,
        'prescription_refill',
        refill.id,
        transaction
      );
      
      await transaction.commit();
      return { refill, pointsEarned };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}
```

### Performance Optimizations

#### Caching Strategy
- Customer profiles cached for 30 minutes
- Prescription data cached for 15 minutes
- Loyalty points cached for 10 minutes
- Health records cached for 1 hour

#### Database Optimizations
- Indexed searches for customer lookup
- Optimized prescription history queries
- Efficient loyalty points calculations
- Batch processing for health metrics

---

**Last Updated**: August 2025  
**Version**: 2.0.0  
**Module Status**: ✅ Production Ready
