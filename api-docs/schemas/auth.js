/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       required:
 *         - id
 *         - name
 *         - email
 *         - role
 *       properties:
 *         id:
 *           type: string
 *           description: The auto-generated ID of the user
 *         name:
 *           type: string
 *           description: The name of the user
 *         email:
 *           type: string
 *           description: The email of the user
 *         role:
 *           type: string
 *           enum: [admin, pharmacist, cashier, inventory, manager]
 *           description: The role of the user
 *         permissions:
 *           type: array
 *           items:
 *             type: string
 *           description: Permissions assigned to the user
 *         branchId:
 *           type: string
 *           description: The ID of the branch this user belongs to
 *         lastLogin:
 *           type: string
 *           format: date-time
 *           description: The date and time of last login
 *       example:
 *         id: "user-001"
 *         name: "Admin Farmanesia"
 *         email: "admin@farmanesia.com"
 *         role: "pharmacist"
 *         permissions: ["finance:read", "finance:write", "inventory:read", "inventory:write"]
 *         branchId: "branch-001"
 *         lastLogin: "2025-04-30T08:15:00Z"
 *     
 *     LoginInput:
 *       type: object
 *       required:
 *         - email
 *         - password
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           description: The user's email
 *         password:
 *           type: string
 *           format: password
 *           description: The user's password
 *       example:
 *         email: "admin@farmanesia.com"
 *         password: "Password123!"
 *     
 *     LoginResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           description: Whether the login was successful
 *         data:
 *           type: object
 *           properties:
 *             user:
 *               $ref: '#/components/schemas/User'
 *             token:
 *               type: string
 *               description: JWT token for authentication
 *         message:
 *           type: string
 *           description: Success or error message
 *       example:
 *         success: true
 *         data:
 *           user:
 *             id: "user-001"
 *             name: "Admin Farmanesia"
 *             email: "admin@farmanesia.com"
 *             role: "pharmacist"
 *             permissions: ["finance:read", "finance:write", "inventory:read", "inventory:write"]
 *             branchId: "branch-001"
 *             lastLogin: "2025-04-30T08:15:00Z"
 *           token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6InVzZXItMDAxIiwiZW1haWwiOiJhZG1pbkBmYXJtYW5lc2lhLmNvbSIsInJvbGUiOiJwaGFybWFjaXN0IiwiaWF0IjoxNjE0MzQ2MjAxLCJleHAiOjE2MTQ0MzI2MDF9.0y-KAbS0BoU15VELrtv1X8Ac4DJM4N6Aqp8lQ"
 *     
 *     ForgotPasswordInput:
 *       type: object
 *       required:
 *         - email
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           description: The email address to send password reset instructions to
 *       example:
 *         email: "admin@farmanesia.com"
 *     
 *     ResetPasswordInput:
 *       type: object
 *       required:
 *         - token
 *         - password
 *         - confirmPassword
 *       properties:
 *         token:
 *           type: string
 *           description: Reset token from the password reset email
 *         password:
 *           type: string
 *           format: password
 *           description: New password
 *         confirmPassword:
 *           type: string
 *           format: password
 *           description: Confirm new password
 *       example:
 *         token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6InVzZXItMDAxIiwiZW1haWwiOiJhZG1pbkBmYXJtYW5lc2lhLmNvbSIsImlhdCI6MTYxNDM0NjIwMSwiZXhwIjoxNjE0NDMyNjAxfQ.0y-KAbS0BoU15VELrtv1X8Ac4DJM4N6Aqp8lQ"
 *         password: "NewPassword123!"
 *         confirmPassword: "NewPassword123!"
 */
