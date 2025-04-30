/**
 * @swagger
 * components:
 *   schemas:
 *     PaymentMethod:
 *       type: object
 *       required:
 *         - id
 *         - name
 *         - type
 *       properties:
 *         id:
 *           type: string
 *           description: The auto-generated ID of the payment method
 *         name:
 *           type: string
 *           description: The name of the payment method
 *         type:
 *           type: string
 *           enum: [Cash, Card, Bank Transfer, E-Wallet, QRIS, BNPL, Other]
 *           description: The type of payment method
 *         description:
 *           type: string
 *           description: Description of the payment method
 *         fee:
 *           type: number
 *           description: The fee percentage for using this payment method
 *         requiresVerification:
 *           type: boolean
 *           description: Whether this payment method requires verification
 *         isActive:
 *           type: boolean
 *           description: Whether this payment method is active
 *         integrationKey:
 *           type: string
 *           description: Integration key for third-party payment services
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: The date and time when the payment method was created
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: The date and time when the payment method was last updated
 *       example:
 *         id: "1"
 *         name: "Cash"
 *         type: "Cash"
 *         description: "Cash payment at counter"
 *         fee: 0
 *         requiresVerification: false
 *         isActive: true
 *         integrationKey: null
 *         createdAt: "2025-04-30T10:30:00Z"
 *         updatedAt: "2025-04-30T10:30:00Z"
 *     
 *     PaymentMethodInput:
 *       type: object
 *       required:
 *         - name
 *         - type
 *       properties:
 *         name:
 *           type: string
 *           description: The name of the payment method
 *         type:
 *           type: string
 *           enum: [Cash, Card, Bank Transfer, E-Wallet, QRIS, BNPL, Other]
 *           description: The type of payment method
 *         description:
 *           type: string
 *           description: Description of the payment method
 *         fee:
 *           type: number
 *           description: The fee percentage for using this payment method
 *         requiresVerification:
 *           type: boolean
 *           description: Whether this payment method requires verification
 *         isActive:
 *           type: boolean
 *           description: Whether this payment method is active
 *         integrationKey:
 *           type: string
 *           description: Integration key for third-party payment services
 *
 *     PaymentMethodToggleInput:
 *       type: object
 *       required:
 *         - id
 *         - isActive
 *       properties:
 *         id:
 *           type: string
 *           description: The ID of the payment method to toggle
 *         isActive:
 *           type: boolean
 *           description: The new active status
 */
