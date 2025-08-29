# Notifications Module Documentation

## 🔔 Notification & Communication System

Comprehensive documentation for the FARMANESIA-EVO Notification and Communication module.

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
The Notifications module manages all communication channels including SMS, email, push notifications, and in-app alerts. It provides automated messaging for appointments, prescriptions, promotions, and system alerts across the entire FARMANESIA-EVO ecosystem.

### Key Components
- **Multi-channel Messaging**: SMS, Email, Push, In-app notifications
- **Automated Workflows**: Prescription reminders, appointment confirmations
- **Template Management**: Customizable message templates
- **Delivery Tracking**: Message status and delivery confirmation
- **Preference Management**: User communication preferences

### Technology Stack
```
Frontend:
├── Next.js 13+ (React Framework)
├── TypeScript (Type Safety)
├── Tailwind CSS (Red-Orange Theme)
├── Shadcn/UI (Component Library)
├── React Notifications (Toast System)
├── Service Worker (Push Notifications)
└── React Icons (Icon System)

Backend:
├── Next.js API Routes
├── Sequelize ORM
├── PostgreSQL Database
├── Redis Queue (Message Queue)
├── Winston Logger
└── Cron Jobs (Scheduled Messages)

External Services:
├── Twilio (SMS Service)
├── SendGrid (Email Service)
├── Firebase (Push Notifications)
├── WhatsApp Business API
└── Telegram Bot API
```

## Product Requirements Document

### Product Vision
Create a comprehensive communication system that enhances customer engagement through timely, personalized, and multi-channel notifications while improving operational efficiency through automated messaging workflows.

### Core Features

#### 1. Multi-channel Communication
- **SMS Notifications**: Text message delivery for urgent communications
- **Email Notifications**: Rich HTML email templates and campaigns
- **Push Notifications**: Mobile and web push notification support
- **In-app Notifications**: Real-time in-application messaging
- **WhatsApp Integration**: WhatsApp Business messaging support

#### 2. Automated Workflows
- **Prescription Reminders**: Automated medication refill reminders
- **Appointment Confirmations**: Booking confirmations and reminders
- **Health Alerts**: Critical health information and drug recalls
- **Promotional Campaigns**: Targeted marketing and loyalty offers
- **System Notifications**: Operational alerts and system updates

#### 3. Template Management
- **Message Templates**: Pre-built templates for common communications
- **Dynamic Content**: Personalized message content with variables
- **Multi-language Support**: Templates in multiple languages
- **Template Versioning**: Version control for template updates
- **A/B Testing**: Template performance testing and optimization

#### 4. Delivery Management
- **Delivery Tracking**: Real-time message delivery status
- **Retry Logic**: Automatic retry for failed deliveries
- **Bounce Handling**: Management of bounced and failed messages
- **Delivery Reports**: Comprehensive delivery analytics
- **Rate Limiting**: Message throttling and quota management

#### 5. Preference Management
- **Communication Preferences**: User-defined notification preferences
- **Opt-in/Opt-out**: Granular subscription management
- **Channel Preferences**: Preferred communication channels per user
- **Frequency Control**: Message frequency and timing preferences
- **Do Not Disturb**: Quiet hours and blackout periods

### User Stories

#### Customer User Stories
```
As a customer, I want to:
- Receive prescription refill reminders via my preferred channel
- Get appointment confirmations and reminders
- Opt-in/out of promotional messages
- Set my communication preferences and quiet hours
- Receive important health alerts and recalls
- Choose between SMS, email, or app notifications
```

#### Staff User Stories
```
As staff, I want to:
- Send notifications to customers easily
- View message delivery status and history
- Use templates for common communications
- Schedule messages for optimal delivery times
- Receive system alerts and operational notifications
- Manage customer communication preferences
```

#### Administrator User Stories
```
As an administrator, I want to:
- Create and manage message templates
- Configure automated notification workflows
- Monitor message delivery performance
- Manage communication service integrations
- Set up compliance and regulatory notifications
- Generate communication analytics and reports
```

## Business Requirements Document

### Business Objectives
1. **Customer Engagement**: Increase customer engagement by 40% through timely notifications
2. **Medication Adherence**: Improve prescription compliance by 35% via reminders
3. **Appointment Efficiency**: Reduce no-shows by 25% through confirmation systems
4. **Operational Efficiency**: Automate 80% of routine communications
5. **Revenue Growth**: Drive 15% revenue increase through targeted promotions

### Functional Requirements

#### Core Notification Operations
- Multi-channel message delivery with fallback options
- Automated workflow triggers based on system events
- Template-based messaging with dynamic content insertion
- Real-time delivery tracking and status monitoring
- Comprehensive preference management system

#### Integration Requirements
- Real-time integration with Customer, Schedule, and POS modules
- External service integration for SMS, email, and push notifications
- Calendar integration for appointment-based notifications
- Inventory integration for stock-related alerts

#### Compliance and Security
- HIPAA compliance for health-related communications
- Opt-in/opt-out compliance with communication regulations
- Data encryption for sensitive message content
- Audit trails for all communication activities

### Non-Functional Requirements

#### Performance
- Message delivery: < 30 seconds for urgent notifications
- Template rendering: < 2 seconds
- Delivery status updates: < 5 seconds
- Bulk message processing: 1000+ messages per minute

#### Scalability
- Support for 100,000+ active notification recipients
- Handle 50,000+ messages per day
- Process 10,000+ concurrent delivery requests
- Multi-tenant notification isolation

#### Reliability
- 99.9% message delivery success rate
- Automatic retry for failed deliveries
- Failover to alternative communication channels
- 24/7 notification service availability

## Entity Relationship Diagram

```mermaid
erDiagram
    NOTIFICATIONS {
        string id PK
        string tenantId FK
        string recipientId FK
        string templateId FK
        string channel
        string subject
        text content
        string status
        text metadata
        datetime scheduledAt
        datetime sentAt
        datetime deliveredAt
        datetime readAt
        integer retryCount
        text errorMessage
        datetime createdAt
    }
    
    NOTIFICATION_TEMPLATES {
        string id PK
        string tenantId FK
        string name
        string category
        string channel
        string subject
        text content
        text variables
        boolean isActive
        string language
        integer version
        datetime createdAt
        datetime updatedAt
    }
    
    NOTIFICATION_PREFERENCES {
        string id PK
        string userId FK
        string channel
        boolean isEnabled
        text preferences
        time quietHoursStart
        time quietHoursEnd
        text timezone
        datetime createdAt
        datetime updatedAt
    }
    
    NOTIFICATION_CAMPAIGNS {
        string id PK
        string tenantId FK
        string name
        string type
        string status
        text targetCriteria
        string templateId FK
        datetime scheduledAt
        datetime startedAt
        datetime completedAt
        integer totalRecipients
        integer sentCount
        integer deliveredCount
        integer failedCount
    }
    
    NOTIFICATION_LOGS {
        string id PK
        string notificationId FK
        string event
        text details
        datetime timestamp
    }
    
    COMMUNICATION_CHANNELS {
        string id PK
        string tenantId FK
        string name
        string type
        text configuration
        boolean isActive
        boolean isDefault
        integer priority
        datetime createdAt
    }
    
    AUTOMATED_WORKFLOWS {
        string id PK
        string tenantId FK
        string name
        string triggerEvent
        text conditions
        string templateId FK
        string channel
        integer delayMinutes
        boolean isActive
        datetime createdAt
    }
    
    MESSAGE_QUEUE {
        string id PK
        string tenantId FK
        string notificationId FK
        string status
        integer priority
        datetime scheduledAt
        integer retryCount
        text errorMessage
        datetime createdAt
    }

    NOTIFICATIONS }o--|| NOTIFICATION_TEMPLATES : uses
    NOTIFICATIONS }o--|| NOTIFICATION_PREFERENCES : respects
    NOTIFICATION_CAMPAIGNS }o--|| NOTIFICATION_TEMPLATES : uses
    NOTIFICATIONS ||--o{ NOTIFICATION_LOGS : tracks
    AUTOMATED_WORKFLOWS }o--|| NOTIFICATION_TEMPLATES : triggers
    NOTIFICATIONS ||--o{ MESSAGE_QUEUE : queues
```

## System Flow Diagrams

### Notification Delivery Flow

```mermaid
flowchart TD
    A[Trigger Event] --> B[Check Workflow Rules]
    B --> C[Load Template]
    C --> D[Personalize Content]
    D --> E[Check User Preferences]
    E --> F{Preferences Allow?}
    F -->|No| G[Skip Notification]
    F -->|Yes| H[Queue Message]
    H --> I[Select Channel]
    I --> J[Send Message]
    J --> K{Delivery Success?}
    K -->|No| L[Retry Logic]
    K -->|Yes| M[Update Status]
    L --> N{Max Retries?}
    N -->|No| J
    N -->|Yes| O[Mark Failed]
    M --> P[Log Delivery]
```

### Campaign Management Flow

```mermaid
flowchart TD
    A[Create Campaign] --> B[Define Target Audience]
    B --> C[Select Template]
    C --> D[Schedule Delivery]
    D --> E[Review Campaign]
    E --> F[Approve Campaign]
    F --> G[Queue Recipients]
    G --> H[Process Batch]
    H --> I[Send Messages]
    I --> J[Track Delivery]
    J --> K{More Batches?}
    K -->|Yes| H
    K -->|No| L[Generate Report]
    L --> M[Campaign Complete]
```

### Preference Management Flow

```mermaid
sequenceDiagram
    participant U as User
    participant P as Preference Service
    participant N as Notification Service
    participant C as Channel Service
    
    U->>P: Update Preferences
    P->>P: Validate Settings
    P->>P: Save Preferences
    P->>N: Notify Preference Change
    N->>C: Update Channel Settings
    C->>U: Confirm Changes
    
    Note over U,C: Future notifications respect new preferences
    
    N->>P: Check Preferences
    P->>N: Return Settings
    N->>N: Apply Preference Rules
    N->>C: Send via Preferred Channel
```

## API Documentation

### Core Endpoints

#### Notification Management

**POST /api/notifications/send**
```typescript
// Send notification
Request: {
  recipientId: string;
  templateId?: string;
  channel: 'sms' | 'email' | 'push' | 'in_app';
  subject?: string;
  content: string;
  variables?: Record<string, any>;
  scheduledAt?: string;
  priority?: 'low' | 'normal' | 'high' | 'urgent';
}

Response: {
  success: boolean;
  data: {
    notificationId: string;
    status: string;
    scheduledAt: string;
    estimatedDelivery: string;
  };
}
```

**GET /api/notifications**
```typescript
// Get notifications
Query Parameters: {
  recipientId?: string;
  channel?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

Response: {
  success: boolean;
  data: Notification[];
  meta: {
    total: number;
    delivered: number;
    pending: number;
    failed: number;
  };
}
```

**GET /api/notifications/[id]/status**
```typescript
// Get notification status
Response: {
  success: boolean;
  data: {
    notificationId: string;
    status: 'queued' | 'sent' | 'delivered' | 'failed' | 'read';
    sentAt?: string;
    deliveredAt?: string;
    readAt?: string;
    errorMessage?: string;
    retryCount: number;
  };
}
```

#### Template Management

**POST /api/notifications/templates**
```typescript
// Create notification template
Request: {
  name: string;
  category: string;
  channel: string;
  subject?: string;
  content: string;
  variables?: string[];
  language?: string;
}

Response: {
  success: boolean;
  data: {
    templateId: string;
    name: string;
    version: number;
  };
}
```

**GET /api/notifications/templates**
```typescript
// Get templates
Query Parameters: {
  category?: string;
  channel?: string;
  language?: string;
  isActive?: boolean;
}

Response: {
  success: boolean;
  data: NotificationTemplate[];
}
```

**POST /api/notifications/templates/[id]/test**
```typescript
// Test template
Request: {
  recipientId: string;
  variables?: Record<string, any>;
}

Response: {
  success: boolean;
  data: {
    preview: string;
    testNotificationId: string;
  };
}
```

#### Campaign Management

**POST /api/notifications/campaigns**
```typescript
// Create campaign
Request: {
  name: string;
  type: 'promotional' | 'informational' | 'reminder';
  templateId: string;
  targetCriteria: {
    customerSegment?: string;
    location?: string;
    ageRange?: [number, number];
    loyaltyTier?: string;
  };
  scheduledAt?: string;
}

Response: {
  success: boolean;
  data: {
    campaignId: string;
    name: string;
    estimatedRecipients: number;
    scheduledAt: string;
  };
}
```

**GET /api/notifications/campaigns/[id]/stats**
```typescript
// Get campaign statistics
Response: {
  success: boolean;
  data: {
    campaignId: string;
    status: string;
    totalRecipients: number;
    sentCount: number;
    deliveredCount: number;
    readCount: number;
    failedCount: number;
    deliveryRate: number;
    readRate: number;
  };
}
```

#### Preference Management

**GET /api/notifications/preferences/[userId]**
```typescript
// Get user preferences
Response: {
  success: boolean;
  data: {
    userId: string;
    preferences: Array<{
      channel: string;
      isEnabled: boolean;
      settings: {
        quietHoursStart?: string;
        quietHoursEnd?: string;
        frequency?: string;
      };
    }>;
  };
}
```

**PUT /api/notifications/preferences/[userId]**
```typescript
// Update user preferences
Request: {
  preferences: Array<{
    channel: string;
    isEnabled: boolean;
    settings?: {
      quietHoursStart?: string;
      quietHoursEnd?: string;
      frequency?: string;
    };
  }>;
}

Response: {
  success: boolean;
  data: {
    userId: string;
    updated: boolean;
  };
}
```

## Database Structure

### Core Tables

#### notifications
```sql
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    recipient_id UUID NOT NULL,
    template_id UUID,
    channel VARCHAR(20) NOT NULL,
    subject VARCHAR(500),
    content TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'queued',
    metadata JSONB,
    scheduled_at TIMESTAMP,
    sent_at TIMESTAMP,
    delivered_at TIMESTAMP,
    read_at TIMESTAMP,
    retry_count INTEGER DEFAULT 0,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (recipient_id) REFERENCES users(id),
    FOREIGN KEY (template_id) REFERENCES notification_templates(id)
);

-- Indexes
CREATE INDEX idx_notifications_tenant_recipient ON notifications(tenant_id, recipient_id);
CREATE INDEX idx_notifications_status ON notifications(status);
CREATE INDEX idx_notifications_channel ON notifications(channel);
CREATE INDEX idx_notifications_scheduled ON notifications(scheduled_at);
CREATE INDEX idx_notifications_created ON notifications(created_at);
```

#### notification_templates
```sql
CREATE TABLE notification_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    name VARCHAR(200) NOT NULL,
    category VARCHAR(50) NOT NULL,
    channel VARCHAR(20) NOT NULL,
    subject VARCHAR(500),
    content TEXT NOT NULL,
    variables TEXT[],
    is_active BOOLEAN DEFAULT true,
    language VARCHAR(10) DEFAULT 'id',
    version INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (tenant_id) REFERENCES tenants(id)
);

-- Indexes
CREATE INDEX idx_notification_templates_tenant ON notification_templates(tenant_id);
CREATE INDEX idx_notification_templates_category ON notification_templates(category);
CREATE INDEX idx_notification_templates_channel ON notification_templates(channel);
```

#### notification_preferences
```sql
CREATE TABLE notification_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    channel VARCHAR(20) NOT NULL,
    is_enabled BOOLEAN DEFAULT true,
    preferences JSONB,
    quiet_hours_start TIME,
    quiet_hours_end TIME,
    timezone VARCHAR(50) DEFAULT 'Asia/Jakarta',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id),
    UNIQUE(user_id, channel)
);

-- Indexes
CREATE INDEX idx_notification_preferences_user ON notification_preferences(user_id);
CREATE INDEX idx_notification_preferences_channel ON notification_preferences(channel);
```

### Key Queries

#### Pending Notifications
```sql
SELECT 
    n.id,
    n.channel,
    n.subject,
    n.content,
    n.scheduled_at,
    u.phone,
    u.email,
    np.is_enabled
FROM notifications n
JOIN users u ON n.recipient_id = u.id
LEFT JOIN notification_preferences np ON u.id = np.user_id AND n.channel = np.channel
WHERE n.tenant_id = ?
    AND n.status = 'queued'
    AND (n.scheduled_at IS NULL OR n.scheduled_at <= CURRENT_TIMESTAMP)
    AND (np.is_enabled IS NULL OR np.is_enabled = true)
ORDER BY n.created_at ASC
LIMIT 100;
```

#### Delivery Statistics
```sql
SELECT 
    DATE_TRUNC('day', created_at) as date,
    channel,
    COUNT(*) as total_sent,
    COUNT(CASE WHEN status = 'delivered' THEN 1 END) as delivered,
    COUNT(CASE WHEN status = 'failed' THEN 1 END) as failed,
    COUNT(CASE WHEN read_at IS NOT NULL THEN 1 END) as read,
    AVG(EXTRACT(EPOCH FROM (delivered_at - sent_at))) as avg_delivery_time
FROM notifications
WHERE tenant_id = ?
    AND created_at >= ?
    AND created_at <= ?
GROUP BY DATE_TRUNC('day', created_at), channel
ORDER BY date DESC, channel;
```

#### Template Usage
```sql
SELECT 
    nt.name,
    nt.category,
    nt.channel,
    COUNT(n.id) as usage_count,
    COUNT(CASE WHEN n.status = 'delivered' THEN 1 END) as successful_deliveries,
    AVG(CASE WHEN n.read_at IS NOT NULL THEN 1.0 ELSE 0.0 END) as read_rate
FROM notification_templates nt
LEFT JOIN notifications n ON nt.id = n.template_id
WHERE nt.tenant_id = ?
    AND nt.is_active = true
    AND n.created_at >= ?
GROUP BY nt.id, nt.name, nt.category, nt.channel
ORDER BY usage_count DESC;
```

## User Guide

### Getting Started

#### 1. Accessing Notifications Module
1. Navigate to `/notifications` in your browser
2. Login with appropriate notification permissions
3. The notification dashboard displays recent activity

#### 2. Sending Notifications

**Manual Notification**
1. Click "Send Notification"
2. Select recipient or group
3. Choose communication channel
4. Select template or write custom message
5. Schedule delivery time (optional)
6. Send notification

**Using Templates**
1. Select notification template
2. Customize template variables
3. Preview message content
4. Choose recipients
5. Send or schedule delivery

#### 3. Managing Templates

**Creating Templates**
1. Navigate to Templates section
2. Click "Create Template"
3. Enter template name and category
4. Select communication channel
5. Write template content with variables
6. Test template with sample data
7. Save and activate template

**Template Variables**
- Use `{{variable_name}}` syntax
- Common variables: `{{first_name}}`, `{{appointment_date}}`, `{{medication_name}}`
- Test templates before activation

#### 4. Campaign Management

**Creating Campaigns**
1. Go to Campaigns section
2. Click "Create Campaign"
3. Define campaign name and type
4. Select target audience criteria
5. Choose message template
6. Schedule campaign delivery
7. Review and launch campaign

**Monitoring Campaigns**
1. View campaign dashboard
2. Monitor delivery progress
3. Track engagement metrics
4. Generate campaign reports
5. Analyze performance data

#### 5. Managing Preferences

**User Preferences**
1. Access user profile settings
2. Configure notification channels
3. Set quiet hours and frequency
4. Choose preferred languages
5. Save preference settings

**System Preferences**
1. Configure default settings
2. Set up automated workflows
3. Manage channel priorities
4. Configure retry policies
5. Set compliance rules

### Advanced Features

#### Automated Workflows
- Set up prescription refill reminders
- Configure appointment confirmations
- Create birthday and anniversary messages
- Set up stock alert notifications

#### A/B Testing
- Create multiple template versions
- Split test different message content
- Analyze performance metrics
- Optimize message effectiveness

#### Integration Features
- Connect with external SMS/email services
- Set up webhook notifications
- Configure API integrations
- Sync with calendar systems

### Troubleshooting

#### Common Issues

**Messages Not Delivering**
- Check recipient contact information
- Verify channel configuration
- Review user preferences settings
- Check service provider status

**Template Rendering Issues**
- Verify variable syntax
- Check template formatting
- Test with sample data
- Review template permissions

**Campaign Performance Issues**
- Analyze delivery timing
- Review target audience criteria
- Check message content quality
- Monitor engagement metrics

## Technical Implementation

### Frontend Architecture

#### Component Structure
```
/modules/notifications/
├── components/
│   ├── NotificationCenter.tsx    # Main notification hub
│   ├── TemplateManager.tsx       # Template management
│   ├── CampaignBuilder.tsx       # Campaign creation
│   ├── PreferenceManager.tsx     # User preferences
│   ├── DeliveryTracker.tsx       # Delivery monitoring
│   └── NotificationAnalytics.tsx # Analytics dashboard
├── hooks/
│   ├── useNotifications.ts       # Notification state
│   ├── useTemplates.ts           # Template management
│   ├── useCampaigns.ts           # Campaign operations
│   └── usePreferences.ts         # Preference handling
├── services/
│   ├── notification-api.ts       # API communication
│   ├── template-service.ts       # Template processing
│   ├── campaign-service.ts       # Campaign management
│   └── delivery-service.ts       # Delivery tracking
└── types/
    └── notification-types.ts     # TypeScript definitions
```

### Backend Implementation

#### Message Queue System
```typescript
// notification-queue.ts
export class NotificationQueue {
  static async enqueue(notification: NotificationInput) {
    // Add to Redis queue with priority
    await redis.zadd(
      'notification_queue',
      notification.priority || 0,
      JSON.stringify(notification)
    );
    
    // Schedule processing
    await this.scheduleProcessing();
  }
  
  static async processQueue() {
    const notifications = await redis.zrange('notification_queue', 0, 99);
    
    for (const notificationData of notifications) {
      const notification = JSON.parse(notificationData);
      
      try {
        await this.sendNotification(notification);
        await redis.zrem('notification_queue', notificationData);
      } catch (error) {
        await this.handleFailure(notification, error);
      }
    }
  }
  
  static async sendNotification(notification: NotificationData) {
    const channel = this.getChannel(notification.channel);
    const result = await channel.send(notification);
    
    await this.updateStatus(notification.id, 'sent');
    return result;
  }
}
```

### Performance Optimizations

#### Caching Strategy
- Template cache for 1 hour
- Preference cache for 30 minutes
- Delivery status cache for 15 minutes
- Campaign data cache for 10 minutes

#### Queue Management
- Priority-based message queuing
- Batch processing for bulk messages
- Rate limiting per channel
- Automatic retry with exponential backoff

---

**Last Updated**: August 2025  
**Version**: 2.0.0  
**Module Status**: ✅ Production Ready
