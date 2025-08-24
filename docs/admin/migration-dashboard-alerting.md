# Migration Dashboard Alerting System

## Overview

The Migration Dashboard Alerting System is a comprehensive solution for monitoring API endpoint performance and notifying administrators when performance metrics exceed defined thresholds. The system integrates with the Migration Dashboard and provides a separate view for managing alerts.

## Features

- **Configurable Alert Thresholds**: Set custom thresholds for response time, error rate, and request volume.
- **Per-User Alert Configuration**: Each administrator can customize their alert settings.
- **Persistent Storage**: Alert configurations and triggered alerts are stored persistently.
- **Alert Distribution**: Notifications can be sent to specific recipients or all administrators.
- **Alert Management**: View, acknowledge, and resolve alerts through a dedicated UI.
- **Alert History**: Track the status changes of alerts including who acknowledged or resolved them.

## Architecture

The alerting system consists of the following components:

1. **Frontend Components**:
   - Dashboard settings UI for configuring alert thresholds
   - Performance alerts page for viewing and managing alerts
   - Endpoint detail modal for examining performance metrics

2. **Backend API Endpoints**:
   - `/api/admin/dashboard-settings`: Manages per-user dashboard settings including alert configurations
   - `/api/admin/performance-alerts`: Handles alert creation, retrieval, and status updates
   - `/api/admin/endpoint-statistics`: Provides performance metrics for monitoring

3. **Persistent Storage**:
   - `data/migration-dashboard-settings.json`: Stores user-specific dashboard settings
   - `data/performance-alerts.json`: Stores all triggered performance alerts

4. **Integration**:
   - Utilizes the existing notification service for alert distribution
   - Integrates with the Migration Dashboard's endpoint monitoring

## Configuration Options

### Alert Settings

The alert configuration includes:

- **Enable/Disable Alerting**: Toggle to enable or disable the alerting system
- **Response Time Threshold**: Maximum acceptable average response time in milliseconds
- **Error Rate Threshold**: Maximum acceptable error rate as a percentage
- **Request Volume Threshold**: Minimum request volume to monitor (to avoid alerts on rarely used endpoints)
- **Alert Recipients**: Comma-separated list of email addresses to receive alerts (empty = all admins)

## Alert Workflow

1. **Threshold Violation Detection**:
   - During regular polling of endpoint statistics, the system checks if any endpoints exceed the configured thresholds
   - If violations are detected, an alert is triggered

2. **Alert Creation**:
   - Alert data including violation details is sent to the `/api/admin/performance-alerts` endpoint
   - The alert is stored with a unique ID, timestamp, and initial status of "new"

3. **Alert Distribution**:
   - If specific recipients are configured, notifications are sent directly to them
   - Otherwise, the notification is distributed to all administrators

4. **Alert Management**:
   - Administrators can view all alerts on the Performance Alerts page (`/admin/performance-alerts`)
   - Alerts can be filtered by status (new, acknowledged, resolved)
   - For each alert, administrators can:
     - View detailed information about the violations
     - Acknowledge the alert (changes status to "acknowledged")
     - Resolve the alert (changes status to "resolved")

## Implementation Details

### Data Structures

#### Performance Alert

```typescript
interface PerformanceAlert {
  id: string;               // Unique identifier
  timestamp: string;        // Creation time
  notification: {           // Notification content
    type: string;
    title: string;
    message: string;
    important: boolean;
    data?: any;
  };
  violations: PerformanceViolation[]; // List of violations
  status: 'new' | 'acknowledged' | 'resolved'; // Alert status
  acknowledgedBy?: string;  // User who acknowledged
  acknowledgedAt?: string;  // Acknowledgment time
  resolvedBy?: string;      // User who resolved
  resolvedAt?: string;      // Resolution time
}
```

#### Performance Violation

```typescript
interface PerformanceViolation {
  endpoint: string;         // API endpoint path
  method: string;           // HTTP method
  conditions: string[];     // List of violated conditions
  stats: {                  // Performance metrics
    totalRequests: number;
    errors: number;
    errorRate: string;
    avgResponseTime: string;
    requestsPerHour: string | number;
  };
}
```

### Dashboard Settings

```typescript
interface DashboardSettings {
  refreshInterval: number;        // Dashboard refresh interval in seconds
  defaultSortColumn: string;      // Default column to sort by
  defaultSortDirection: string;   // Default sort direction ('asc' or 'desc')
  errorRateThreshold: number;     // Error rate threshold for highlighting
  alertConfig: {
    enabled: boolean;             // Whether alerts are enabled
    responseTimeThreshold: number; // Response time threshold in ms
    errorRateThreshold: number;    // Error rate threshold (%)
    requestVolumeThreshold: number; // Request volume threshold
    alertRecipients: string[];     // List of recipients
  };
}
```

## API Endpoints

### Dashboard Settings API

#### GET /api/admin/dashboard-settings

Retrieves dashboard settings for the authenticated user.

**Response:**
```json
{
  "success": true,
  "data": {
    "refreshInterval": 30,
    "defaultSortColumn": "errorRate",
    "defaultSortDirection": "desc",
    "errorRateThreshold": 5,
    "alertConfig": {
      "enabled": true,
      "responseTimeThreshold": 500,
      "errorRateThreshold": 5,
      "requestVolumeThreshold": 10,
      "alertRecipients": []
    }
  }
}
```

#### POST /api/admin/dashboard-settings

Updates dashboard settings for the authenticated user.

**Request Body:**
```json
{
  "refreshInterval": 60,
  "defaultSortColumn": "avgResponseTime",
  "defaultSortDirection": "desc",
  "errorRateThreshold": 10,
  "alertConfig": {
    "enabled": true,
    "responseTimeThreshold": 1000,
    "errorRateThreshold": 10,
    "requestVolumeThreshold": 5,
    "alertRecipients": ["admin1@example.com", "admin2@example.com"]
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Dashboard settings updated successfully"
}
```

### Performance Alerts API

#### GET /api/admin/performance-alerts

Retrieves performance alerts, optionally filtered by status.

**Query Parameters:**
- `status` (optional): Filter by alert status ('new', 'acknowledged', 'resolved')

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "timestamp": "2023-05-01T14:30:00Z",
      "notification": {
        "type": "system",
        "title": "Peringatan Performa 3 Endpoint",
        "message": "3 endpoint melebihi ambang batas performa yang ditentukan.",
        "important": true,
        "data": {
          "referenceType": "endpoint_alert",
          "actionUrl": "/admin/migration-dashboard"
        }
      },
      "violations": [
        {
          "endpoint": "/api/finance/summary",
          "method": "GET",
          "conditions": ["Waktu respons > 500ms"],
          "stats": {
            "totalRequests": 120,
            "errors": 3,
            "errorRate": "2.5%",
            "avgResponseTime": "650ms",
            "requestsPerHour": 15
          }
        }
      ],
      "status": "new"
    }
  ]
}
```

#### POST /api/admin/performance-alerts

Creates a new performance alert.

**Request Body:**
```json
{
  "notification": {
    "type": "system",
    "title": "Peringatan Performa 2 Endpoint",
    "message": "2 endpoint melebihi ambang batas performa yang ditentukan.",
    "important": true,
    "data": {
      "referenceType": "endpoint_alert",
      "actionUrl": "/admin/migration-dashboard"
    }
  },
  "violations": [
    {
      "endpoint": "/api/inventory/products",
      "method": "GET",
      "conditions": ["Error rate > 5%"],
      "stats": {
        "totalRequests": 250,
        "errors": 15,
        "errorRate": "6%",
        "avgResponseTime": "320ms",
        "requestsPerHour": 30
      }
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Performance alert created successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "timestamp": "2023-05-01T15:45:00Z",
    "status": "new",
    "notification": {...},
    "violations": [...]
  }
}
```

#### PATCH /api/admin/performance-alerts

Updates the status of a performance alert.

**Request Body:**
```json
{
  "alertId": "550e8400-e29b-41d4-a716-446655440000",
  "action": "acknowledge" // or "resolve"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Alert status updated successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "status": "acknowledged",
    "acknowledgedBy": "Admin User",
    "acknowledgedAt": "2023-05-01T16:30:00Z",
    "timestamp": "2023-05-01T14:30:00Z",
    "notification": {...},
    "violations": [...]
  }
}
```

## Best Practices

1. **Setting Thresholds**:
   - Start with conservative thresholds and adjust based on observed patterns
   - Consider different thresholds for different types of endpoints

2. **Alert Management**:
   - Acknowledge alerts promptly to indicate someone is investigating
   - Only resolve alerts once the underlying issue has been addressed
   - Document resolutions and follow-up actions

3. **Reducing Alert Noise**:
   - Use the request volume threshold to avoid alerts on rarely used endpoints
   - Group related violations into a single alert to avoid alert fatigue
   - Configure specific recipients for alerts based on responsibility areas

## Troubleshooting

### Common Issues

1. **No Alerts Being Triggered**:
   - Verify that alerting is enabled in dashboard settings
   - Check that thresholds are set to reasonable values
   - Ensure there is enough traffic to endpoints to trigger alerts

2. **Too Many Alerts**:
   - Increase thresholds to more appropriate levels
   - Increase the request volume threshold to ignore low-traffic endpoints
   - Consider implementing alert cooldown periods

3. **Alert Notifications Not Received**:
   - Verify email addresses in the recipients list
   - Check notification service logs for delivery issues
   - Ensure the notification service is properly configured

## Future Enhancements

1. **Real-time Alerting**:
   - Implement WebSocket-based real-time notifications
   - Add browser push notifications for critical alerts

2. **Alert Categorization**:
   - Add severity levels (low, medium, high, critical)
   - Categorize alerts by affected module or system area

3. **Trend Analysis**:
   - Add historical performance trend visualization
   - Implement predictive alerts based on pattern recognition

4. **Integration Options**:
   - Add webhook support for integration with external systems
   - Implement SMS or mobile app notifications for critical alerts
