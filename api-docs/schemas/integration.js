/**
 * @swagger
 * components:
 *   schemas:
 *     Integration:
 *       type: object
 *       required:
 *         - id
 *         - name
 *         - type
 *         - apiEndpoint
 *       properties:
 *         id:
 *           type: string
 *           description: The auto-generated ID of the integration
 *         name:
 *           type: string
 *           description: The name of the integration
 *         type:
 *           type: string
 *           enum: [Payment Gateway, Tax Authority, Inventory, Shipping, ERP, Accounting, Other]
 *           description: The type of integration
 *         description:
 *           type: string
 *           description: Description of the integration
 *         apiEndpoint:
 *           type: string
 *           description: The API endpoint URL
 *         apiKey:
 *           type: string
 *           description: API key for authentication (masked for security)
 *         isActive:
 *           type: boolean
 *           description: Whether this integration is active
 *         lastUpdated:
 *           type: string
 *           format: date-time
 *           description: When the integration was last updated
 *         lastSync:
 *           type: string
 *           format: date-time
 *           description: When the integration was last synchronized
 *         syncFrequency:
 *           type: string
 *           enum: [Realtime, Hourly, Daily, Weekly, Monthly, Manual]
 *           description: How often the integration is synchronized
 *       example:
 *         id: "1"
 *         name: "Midtrans Payment Gateway"
 *         type: "Payment Gateway"
 *         description: "Integration with Midtrans for payment processing"
 *         apiEndpoint: "https://api.midtrans.com"
 *         apiKey: "mid-******-******"
 *         isActive: true
 *         lastUpdated: "2025-04-15T14:30:00Z"
 *         lastSync: "2025-04-30T08:15:00Z"
 *         syncFrequency: "Hourly"
 *     
 *     IntegrationInput:
 *       type: object
 *       required:
 *         - name
 *         - type
 *         - apiEndpoint
 *         - apiKey
 *       properties:
 *         name:
 *           type: string
 *           description: The name of the integration
 *         type:
 *           type: string
 *           enum: [Payment Gateway, Tax Authority, Inventory, Shipping, ERP, Accounting, Other]
 *           description: The type of integration
 *         description:
 *           type: string
 *           description: Description of the integration
 *         apiEndpoint:
 *           type: string
 *           description: The API endpoint URL
 *         apiKey:
 *           type: string
 *           description: API key for authentication
 *         isActive:
 *           type: boolean
 *           description: Whether this integration is active
 *         syncFrequency:
 *           type: string
 *           enum: [Realtime, Hourly, Daily, Weekly, Monthly, Manual]
 *           description: How often the integration is synchronized
 *
 *     IntegrationToggleInput:
 *       type: object
 *       required:
 *         - id
 *         - isActive
 *       properties:
 *         id:
 *           type: string
 *           description: The ID of the integration to toggle
 *         isActive:
 *           type: boolean
 *           description: The new active status
 *
 *     IntegrationSyncResult:
 *       type: object
 *       properties:
 *         integrationId:
 *           type: string
 *           description: The ID of the integration
 *         status:
 *           type: string
 *           enum: [Success, Failed, Partial]
 *           description: The status of the synchronization
 *         message:
 *           type: string
 *           description: The result message or error message
 *         syncTime:
 *           type: string
 *           format: date-time
 *           description: When the synchronization was performed
 *         recordsProcessed:
 *           type: integer
 *           description: Number of records processed during sync
 *         detailedLog:
 *           type: string
 *           description: Detailed synchronization log (can be truncated if too long)
 *       example:
 *         integrationId: "1"
 *         status: "Success"
 *         message: "Synchronization completed successfully"
 *         syncTime: "2025-04-30T08:15:00Z"
 *         recordsProcessed: 142
 *         detailedLog: "Started sync at 08:15:00. Processed 142 records. Completed at 08:15:12."
 */
