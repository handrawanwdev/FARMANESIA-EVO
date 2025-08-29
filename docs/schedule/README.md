# Schedule Module Documentation

## 📅 Staff Scheduling & Appointment Management System

Comprehensive documentation for the FARMANESIA-EVO Schedule Management module.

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
The Schedule module manages comprehensive staff scheduling, appointment booking, shift management, and resource allocation across pharmacy and clinic operations. It integrates with HR for staff management and customer systems for appointment booking.

### Key Components
- **Staff Scheduling**: Employee shift planning and management
- **Appointment Booking**: Patient appointment scheduling and management
- **Resource Management**: Room and equipment scheduling
- **Shift Exchange**: Staff shift trading and coverage system
- **Calendar Integration**: Multi-view calendar with conflict detection

### Technology Stack
```
Frontend:
├── Next.js 13+ (React Framework)
├── TypeScript (Type Safety)
├── Tailwind CSS (Red-Orange Theme)
├── Shadcn/UI (Component Library)
├── React Calendar (Schedule Views)
├── React DnD (Drag & Drop)
└── React Icons (Icon System)

Backend:
├── Next.js API Routes
├── Sequelize ORM
├── PostgreSQL Database
├── NextAuth.js (Authentication)
├── Winston Logger
└── Redis Cache

Integration:
├── HR Integration (Staff Management)
├── Customer Integration (Appointments)
├── Notification Integration (Reminders)
├── Calendar Integration (External Calendars)
└── POS Integration (Staff Tracking)
```

## Product Requirements Document

### Product Vision
Create an intelligent scheduling system that optimizes staff allocation, reduces scheduling conflicts, improves patient appointment experience, and provides comprehensive workforce management tools for pharmacy and clinic operations.

### Core Features

#### 1. Staff Schedule Management
- **Shift Planning**: Create and manage employee work schedules
- **Template Scheduling**: Recurring schedule templates and patterns
- **Availability Management**: Staff availability tracking and preferences
- **Overtime Tracking**: Monitor and control overtime hours
- **Compliance**: Labor law compliance and break scheduling

#### 2. Appointment Booking System
- **Patient Appointments**: Comprehensive appointment scheduling for clinic services
- **Service Scheduling**: Different appointment types and durations
- **Provider Availability**: Doctor and specialist availability management
- **Waitlist Management**: Automatic appointment filling from waitlists
- **Reminder System**: Automated appointment reminders via SMS/email

#### 3. Shift Exchange & Coverage
- **Shift Trading**: Employee shift exchange requests and approvals
- **Coverage Requests**: Find coverage for sick days and emergencies
- **Approval Workflow**: Manager approval for schedule changes
- **Notification System**: Real-time notifications for schedule updates
- **Audit Trail**: Complete history of schedule changes

#### 4. Resource Scheduling
- **Room Booking**: Consultation room and facility scheduling
- **Equipment Scheduling**: Medical equipment and resource allocation
- **Capacity Management**: Monitor and optimize facility utilization
- **Conflict Detection**: Prevent double-booking and resource conflicts
- **Maintenance Scheduling**: Equipment maintenance and downtime planning

#### 5. Analytics & Reporting
- **Schedule Analytics**: Staff utilization and efficiency metrics
- **Appointment Analytics**: Patient flow and appointment statistics
- **Resource Utilization**: Facility and equipment usage reports
- **Performance Metrics**: Staff productivity and attendance tracking
- **Forecasting**: Demand prediction and schedule optimization

### User Stories

#### Manager User Stories
```
As a manager, I want to:
- Create and manage staff schedules efficiently
- Monitor staff attendance and overtime
- Approve shift exchange requests
- Optimize resource allocation and utilization
- Generate scheduling reports and analytics
- Ensure adequate staffing levels at all times
```

#### Employee User Stories
```
As an employee, I want to:
- View my work schedule and upcoming shifts
- Request time off and schedule changes
- Trade shifts with other employees
- Set my availability preferences
- Receive notifications about schedule updates
- Access my schedule from mobile devices
```

#### Patient User Stories
```
As a patient, I want to:
- Book appointments online easily
- View available appointment slots
- Receive appointment reminders
- Reschedule or cancel appointments
- See doctor availability and specialties
- Get waitlist notifications for earlier slots
```

## Business Requirements Document

### Business Objectives
1. **Operational Efficiency**: Reduce scheduling time by 60% through automation
2. **Staff Satisfaction**: Improve employee satisfaction by 25% via flexible scheduling
3. **Patient Experience**: Reduce appointment wait times by 30%
4. **Cost Optimization**: Optimize labor costs through better schedule planning
5. **Compliance**: Ensure 100% compliance with labor regulations

### Functional Requirements

#### Core Scheduling Operations
- Comprehensive staff schedule creation and management
- Multi-location scheduling with cross-location coverage
- Appointment booking with conflict detection and resolution
- Resource allocation and facility management
- Automated reminder and notification system

#### Integration Requirements
- Real-time integration with HR systems for staff data
- Customer system integration for appointment booking
- POS integration for staff clock-in/clock-out tracking
- Payroll system integration for hours calculation

#### Reporting and Analytics
- Real-time scheduling dashboards and KPIs
- Staff utilization and productivity reports
- Appointment analytics and patient flow metrics
- Resource utilization and optimization reports

### Non-Functional Requirements

#### Performance
- Schedule loading: < 2 seconds
- Appointment booking: < 3 seconds
- Shift exchange processing: < 1 second
- Calendar view rendering: < 2 seconds

#### Scalability
- Support for 500+ employees across multiple locations
- Handle 10,000+ appointments per month
- Process 1,000+ schedule changes per day
- Multi-timezone support for distributed operations

#### Availability
- 99.9% uptime for critical scheduling functions
- Real-time synchronization across all devices
- Offline capability for mobile schedule viewing
- Automatic backup and disaster recovery

## Entity Relationship Diagram

```mermaid
erDiagram
    EMPLOYEES {
        string id PK
        string tenantId FK
        string employeeNumber
        string firstName
        string lastName
        string email
        string phone
        string department
        string position
        string employmentType
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }
    
    SCHEDULES {
        string id PK
        string tenantId FK
        string employeeId FK
        string shiftTemplateId FK
        date scheduleDate
        time startTime
        time endTime
        decimal hoursScheduled
        string status
        string locationId FK
        text notes
        datetime createdAt
        datetime updatedAt
    }
    
    SHIFT_TEMPLATES {
        string id PK
        string tenantId FK
        string name
        string description
        time startTime
        time endTime
        decimal duration
        string recurrencePattern
        boolean isActive
        datetime createdAt
    }
    
    APPOINTMENTS {
        string id PK
        string tenantId FK
        string customerId FK
        string providerId FK
        string serviceId FK
        string roomId FK
        datetime appointmentDate
        datetime startTime
        datetime endTime
        integer duration
        string status
        string type
        text notes
        text symptoms
        datetime createdAt
        datetime updatedAt
    }
    
    SHIFT_EXCHANGES {
        string id PK
        string tenantId FK
        string requesterId FK
        string covererId FK
        string originalScheduleId FK
        string replacementScheduleId FK
        string status
        text reason
        datetime requestDate
        datetime approvedDate
        string approvedBy FK
        text approverNotes
    }
    
    AVAILABILITY_PREFERENCES {
        string id PK
        string employeeId FK
        string dayOfWeek
        time preferredStartTime
        time preferredEndTime
        boolean isAvailable
        string preferenceType
        date effectiveFrom
        date effectiveTo
        datetime createdAt
    }
    
    APPOINTMENT_SERVICES {
        string id PK
        string tenantId FK
        string name
        string description
        integer defaultDuration
        decimal price
        string category
        boolean requiresProvider
        boolean isActive
        datetime createdAt
    }
    
    ROOMS {
        string id PK
        string tenantId FK
        string name
        string type
        integer capacity
        text equipment
        boolean isActive
        string locationId FK
        datetime createdAt
    }
    
    TIME_OFF_REQUESTS {
        string id PK
        string tenantId FK
        string employeeId FK
        string type
        date startDate
        date endDate
        decimal hoursRequested
        string status
        text reason
        datetime requestDate
        datetime approvedDate
        string approvedBy FK
        text approverNotes
    }

    EMPLOYEES ||--o{ SCHEDULES : has
    EMPLOYEES ||--o{ APPOINTMENTS : provides
    EMPLOYEES ||--o{ SHIFT_EXCHANGES : requests
    EMPLOYEES ||--o{ AVAILABILITY_PREFERENCES : sets
    EMPLOYEES ||--o{ TIME_OFF_REQUESTS : submits
    SHIFT_TEMPLATES ||--o{ SCHEDULES : generates
    APPOINTMENTS }o--|| APPOINTMENT_SERVICES : uses
    APPOINTMENTS }o--|| ROOMS : books
    SCHEDULES ||--o{ SHIFT_EXCHANGES : involves
```

## System Flow Diagrams

### Staff Scheduling Flow

```mermaid
flowchart TD
    A[Create Schedule Period] --> B[Load Staff Availability]
    B --> C[Apply Shift Templates]
    C --> D[Check Staffing Requirements]
    D --> E{Adequate Coverage?}
    E -->|No| F[Identify Gaps]
    E -->|Yes| G[Optimize Schedule]
    F --> H[Request Additional Coverage]
    H --> I[Assign Additional Shifts]
    I --> G
    G --> J[Check Labor Compliance]
    J --> K[Publish Schedule]
    K --> L[Notify Staff]
```

### Appointment Booking Flow

```mermaid
flowchart TD
    A[Patient Requests Appointment] --> B[Select Service Type]
    B --> C[Check Provider Availability]
    C --> D[Check Room Availability]
    D --> E{Slots Available?}
    E -->|No| F[Add to Waitlist]
    E -->|Yes| G[Select Preferred Time]
    F --> H[Notify When Available]
    G --> I[Confirm Appointment Details]
    I --> J[Send Confirmation]
    J --> K[Add to Calendar]
    K --> L[Schedule Reminders]
```

### Shift Exchange Flow

```mermaid
sequenceDiagram
    participant E1 as Employee 1
    participant S as System
    participant E2 as Employee 2
    participant M as Manager
    
    E1->>S: Request Shift Exchange
    S->>S: Find Eligible Employees
    S->>E2: Notify Exchange Opportunity
    E2->>S: Accept Exchange Request
    S->>M: Send for Approval
    M->>S: Approve/Reject Exchange
    
    alt Approved
        S->>S: Update Schedules
        S->>E1: Confirm Exchange
        S->>E2: Confirm Exchange
        S->>S: Send Calendar Updates
    else Rejected
        S->>E1: Notify Rejection
        S->>E2: Notify Rejection
    end
```

## API Documentation

### Core Endpoints

#### Schedule Management

**POST /api/schedules**
```typescript
// Create new schedule
Request: {
  employeeId: string;
  scheduleDate: string;
  startTime: string;
  endTime: string;
  locationId: string;
  shiftTemplateId?: string;
  notes?: string;
}

Response: {
  success: boolean;
  data: {
    id: string;
    employeeId: string;
    scheduleDate: string;
    startTime: string;
    endTime: string;
    hoursScheduled: number;
    status: string;
  };
}
```

**GET /api/schedules**
```typescript
// Get schedules
Query Parameters: {
  startDate?: string;
  endDate?: string;
  employeeId?: string;
  locationId?: string;
  status?: string;
  page?: number;
  limit?: number;
}

Response: {
  success: boolean;
  data: Schedule[];
  meta: {
    total: number;
    totalHours: number;
    employeeCount: number;
  };
}
```

**PUT /api/schedules/[id]**
```typescript
// Update schedule
Request: {
  startTime?: string;
  endTime?: string;
  status?: string;
  notes?: string;
}

Response: {
  success: boolean;
  data: {
    id: string;
    status: string;
    hoursScheduled: number;
  };
}
```

#### Appointment Management

**POST /api/appointments**
```typescript
// Book new appointment
Request: {
  customerId: string;
  providerId: string;
  serviceId: string;
  appointmentDate: string;
  startTime: string;
  duration?: number;
  notes?: string;
  symptoms?: string;
}

Response: {
  success: boolean;
  data: {
    id: string;
    appointmentNumber: string;
    appointmentDate: string;
    startTime: string;
    endTime: string;
    status: string;
    confirmationCode: string;
  };
}
```

**GET /api/appointments/availability**
```typescript
// Check provider availability
Query Parameters: {
  providerId: string;
  serviceId: string;
  date: string;
  duration?: number;
}

Response: {
  success: boolean;
  data: {
    availableSlots: Array<{
      startTime: string;
      endTime: string;
      duration: number;
    }>;
    nextAvailableDate: string;
  };
}
```

**PUT /api/appointments/[id]/reschedule**
```typescript
// Reschedule appointment
Request: {
  newDate: string;
  newStartTime: string;
  reason?: string;
}

Response: {
  success: boolean;
  data: {
    id: string;
    appointmentDate: string;
    startTime: string;
    endTime: string;
    status: string;
  };
}
```

#### Shift Exchange

**POST /api/schedules/exchange-request**
```typescript
// Request shift exchange
Request: {
  originalScheduleId: string;
  reason: string;
  preferredCoverers?: string[];
}

Response: {
  success: boolean;
  data: {
    exchangeId: string;
    status: string;
    eligibleEmployees: Employee[];
  };
}
```

**POST /api/schedules/exchange/[id]/accept**
```typescript
// Accept shift exchange
Request: {
  covererId: string;
  notes?: string;
}

Response: {
  success: boolean;
  data: {
    exchangeId: string;
    status: string;
    requiresApproval: boolean;
  };
}
```

#### Time Off Management

**POST /api/time-off/request**
```typescript
// Submit time off request
Request: {
  employeeId: string;
  type: 'vacation' | 'sick' | 'personal' | 'emergency';
  startDate: string;
  endDate: string;
  reason: string;
  hoursRequested: number;
}

Response: {
  success: boolean;
  data: {
    requestId: string;
    status: string;
    hoursRequested: number;
    requiresApproval: boolean;
  };
}
```

**GET /api/time-off/balance**
```typescript
// Get time off balance
Query Parameters: {
  employeeId: string;
  year?: number;
}

Response: {
  success: boolean;
  data: {
    vacation: {
      accrued: number;
      used: number;
      available: number;
    };
    sick: {
      accrued: number;
      used: number;
      available: number;
    };
    personal: {
      accrued: number;
      used: number;
      available: number;
    };
  };
}
```

## Database Structure

### Core Tables

#### schedules
```sql
CREATE TABLE schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    employee_id UUID NOT NULL,
    shift_template_id UUID,
    schedule_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    hours_scheduled DECIMAL(4,2) NOT NULL,
    status VARCHAR(20) DEFAULT 'scheduled',
    location_id UUID,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (employee_id) REFERENCES employees(id),
    FOREIGN KEY (shift_template_id) REFERENCES shift_templates(id),
    FOREIGN KEY (location_id) REFERENCES locations(id)
);

-- Indexes
CREATE INDEX idx_schedules_tenant_date ON schedules(tenant_id, schedule_date);
CREATE INDEX idx_schedules_employee ON schedules(employee_id);
CREATE INDEX idx_schedules_location ON schedules(location_id);
CREATE INDEX idx_schedules_status ON schedules(status);
```

#### appointments
```sql
CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    customer_id UUID NOT NULL,
    provider_id UUID NOT NULL,
    service_id UUID NOT NULL,
    room_id UUID,
    appointment_date DATE NOT NULL,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    duration INTEGER NOT NULL,
    status VARCHAR(20) DEFAULT 'scheduled',
    type VARCHAR(50) DEFAULT 'consultation',
    notes TEXT,
    symptoms TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (customer_id) REFERENCES customers(id),
    FOREIGN KEY (provider_id) REFERENCES employees(id),
    FOREIGN KEY (service_id) REFERENCES appointment_services(id),
    FOREIGN KEY (room_id) REFERENCES rooms(id)
);

-- Indexes
CREATE INDEX idx_appointments_tenant_date ON appointments(tenant_id, appointment_date);
CREATE INDEX idx_appointments_provider ON appointments(provider_id);
CREATE INDEX idx_appointments_customer ON appointments(customer_id);
CREATE INDEX idx_appointments_status ON appointments(status);
CREATE INDEX idx_appointments_time ON appointments(start_time, end_time);
```

#### shift_exchanges
```sql
CREATE TABLE shift_exchanges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    requester_id UUID NOT NULL,
    coverer_id UUID,
    original_schedule_id UUID NOT NULL,
    replacement_schedule_id UUID,
    status VARCHAR(20) DEFAULT 'pending',
    reason TEXT,
    request_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    approved_date TIMESTAMP,
    approved_by UUID,
    approver_notes TEXT,
    
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (requester_id) REFERENCES employees(id),
    FOREIGN KEY (coverer_id) REFERENCES employees(id),
    FOREIGN KEY (original_schedule_id) REFERENCES schedules(id),
    FOREIGN KEY (replacement_schedule_id) REFERENCES schedules(id),
    FOREIGN KEY (approved_by) REFERENCES employees(id)
);

-- Indexes
CREATE INDEX idx_shift_exchanges_tenant ON shift_exchanges(tenant_id);
CREATE INDEX idx_shift_exchanges_requester ON shift_exchanges(requester_id);
CREATE INDEX idx_shift_exchanges_status ON shift_exchanges(status);
```

### Key Queries

#### Staff Schedule Summary
```sql
SELECT 
    e.first_name,
    e.last_name,
    e.department,
    COUNT(s.id) as shifts_scheduled,
    SUM(s.hours_scheduled) as total_hours,
    AVG(s.hours_scheduled) as avg_shift_length
FROM employees e
LEFT JOIN schedules s ON e.id = s.employee_id 
    AND s.schedule_date >= ? 
    AND s.schedule_date <= ?
    AND s.status = 'scheduled'
WHERE e.tenant_id = ?
    AND e.is_active = true
GROUP BY e.id, e.first_name, e.last_name, e.department
ORDER BY total_hours DESC;
```

#### Appointment Availability
```sql
SELECT 
    DATE(start_time) as appointment_date,
    COUNT(*) as total_appointments,
    COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed,
    COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled,
    COUNT(CASE WHEN status = 'no_show' THEN 1 END) as no_shows,
    AVG(duration) as avg_duration
FROM appointments
WHERE tenant_id = ?
    AND start_time >= ?
    AND start_time <= ?
GROUP BY DATE(start_time)
ORDER BY appointment_date;
```

#### Coverage Analysis
```sql
SELECT 
    s.schedule_date,
    s.location_id,
    COUNT(DISTINCT s.employee_id) as staff_count,
    SUM(s.hours_scheduled) as total_coverage_hours,
    MIN(s.start_time) as earliest_start,
    MAX(s.end_time) as latest_end
FROM schedules s
JOIN employees e ON s.employee_id = e.id
WHERE s.tenant_id = ?
    AND s.schedule_date >= ?
    AND s.schedule_date <= ?
    AND s.status = 'scheduled'
    AND e.is_active = true
GROUP BY s.schedule_date, s.location_id
ORDER BY s.schedule_date, s.location_id;
```

## User Guide

### Getting Started

#### 1. Accessing Schedule Module
1. Navigate to `/schedule` in your browser
2. Login with appropriate scheduling permissions
3. The schedule dashboard displays current week view

#### 2. Creating Staff Schedules

**Step 1: Select Time Period**
1. Choose schedule period (week/month)
2. Select location if multi-location
3. Load existing schedules and templates

**Step 2: Assign Shifts**
1. Drag and drop shifts to employees
2. Use shift templates for recurring patterns
3. Check for conflicts and coverage gaps
4. Verify labor compliance rules

**Step 3: Publish Schedule**
1. Review final schedule
2. Check staffing requirements
3. Publish to staff
4. Send notifications

#### 3. Booking Appointments

**Patient Self-Service Booking**
1. Patient selects service type
2. System shows available providers
3. Display available time slots
4. Patient confirms appointment
5. Automatic confirmation sent

**Staff-Assisted Booking**
1. Search for patient record
2. Select appointment service
3. Choose provider and time
4. Add appointment notes
5. Confirm and schedule reminders

#### 4. Managing Shift Exchanges

**Requesting Shift Exchange**
1. Employee selects shift to exchange
2. Provides reason for exchange
3. System finds eligible coverage
4. Sends notifications to potential covers
5. Awaits acceptance and approval

**Covering Shifts**
1. Receive shift coverage notification
2. Review shift details and requirements
3. Accept or decline coverage
4. Manager approval if required
5. Schedule automatically updated

#### 5. Time Off Management

**Submitting Time Off Requests**
1. Select time off type and dates
2. Check available balance
3. Provide reason and details
4. Submit for manager approval
5. Receive approval notification

**Manager Approval Process**
1. Review time off requests
2. Check staffing impact
3. Approve or request modifications
4. Update employee balances
5. Notify employee of decision

### Advanced Features

#### Schedule Templates
- Create recurring shift patterns
- Apply templates to multiple employees
- Seasonal schedule variations
- Holiday and special event scheduling

#### Resource Management
- Room and equipment booking
- Capacity planning and optimization
- Maintenance scheduling
- Conflict resolution

#### Analytics and Reporting
- Staff utilization reports
- Appointment analytics
- Schedule compliance monitoring
- Labor cost analysis

### Troubleshooting

#### Common Issues

**Schedule Conflicts**
- Check for overlapping shifts
- Verify employee availability
- Review labor law compliance
- Resolve resource conflicts

**Appointment Booking Issues**
- Verify provider availability
- Check room booking conflicts
- Confirm service requirements
- Review patient eligibility

**Shift Exchange Problems**
- Check employee qualifications
- Verify manager approval settings
- Review exchange policies
- Confirm notification delivery

## Technical Implementation

### Frontend Architecture

#### Component Structure
```
/modules/schedule/
├── components/
│   ├── ScheduleDashboard.tsx     # Main dashboard
│   ├── CalendarView.tsx          # Calendar interface
│   ├── AppointmentBooking.tsx    # Appointment system
│   ├── ShiftExchange.tsx         # Shift trading
│   ├── TimeOffManager.tsx        # Time off requests
│   └── ScheduleAnalytics.tsx     # Analytics dashboard
├── hooks/
│   ├── useSchedule.ts            # Schedule data management
│   ├── useAppointments.ts        # Appointment operations
│   ├── useShiftExchange.ts       # Shift exchange logic
│   └── useTimeOff.ts             # Time off operations
├── services/
│   ├── schedule-api.ts           # API communication
│   ├── appointment-service.ts    # Appointment logic
│   ├── availability-service.ts   # Availability checking
│   └── notification-service.ts   # Reminder system
└── types/
    └── schedule-types.ts         # TypeScript definitions
```

### Backend Implementation

#### Sequelize Adapters
```typescript
// schedule-adapter.ts
export class ScheduleAdapter {
  static async createSchedule(scheduleData: ScheduleInput) {
    const transaction = await sequelize.transaction();
    
    try {
      // Check for conflicts
      const conflicts = await this.checkScheduleConflicts(
        scheduleData.employeeId,
        scheduleData.scheduleDate,
        scheduleData.startTime,
        scheduleData.endTime
      );
      
      if (conflicts.length > 0) {
        throw new Error('Schedule conflict detected');
      }
      
      // Calculate hours
      const hoursScheduled = this.calculateHours(
        scheduleData.startTime,
        scheduleData.endTime
      );
      
      // Create schedule
      const schedule = await Schedule.create({
        ...scheduleData,
        hoursScheduled,
        status: 'scheduled'
      }, { transaction });
      
      // Send notifications
      await NotificationService.sendScheduleNotification(
        scheduleData.employeeId,
        'schedule_created',
        schedule
      );
      
      await transaction.commit();
      return schedule;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
  
  static async processShiftExchange(exchangeData: ShiftExchangeInput) {
    const transaction = await sequelize.transaction();
    
    try {
      // Create exchange request
      const exchange = await ShiftExchange.create(exchangeData, { transaction });
      
      // Find eligible employees for coverage
      const eligibleEmployees = await this.findEligibleCoverage(
        exchangeData.originalScheduleId
      );
      
      // Send notifications to eligible employees
      for (const employee of eligibleEmployees) {
        await NotificationService.sendShiftExchangeNotification(
          employee.id,
          'coverage_opportunity',
          exchange
        );
      }
      
      await transaction.commit();
      return { exchange, eligibleEmployees };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}
```

### Performance Optimizations

#### Caching Strategy
- Schedule data cached for 15 minutes
- Appointment availability cached for 5 minutes
- Employee availability cached for 30 minutes
- Room booking data cached for 10 minutes

#### Database Optimizations
- Indexed queries for schedule lookups
- Optimized availability checking algorithms
- Efficient conflict detection queries
- Bulk operations for schedule updates

---

**Last Updated**: August 2025  
**Version**: 2.0.0  
**Module Status**: ✅ Production Ready
