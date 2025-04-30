/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Authenticate user and get token
 *     tags: [Authentication]
 *     description: Login with email and password to get authentication token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginInput'
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LoginResponse'
 *             examples:
 *               success:
 *                 value:
 *                   success: true
 *                   data:
 *                     user:
 *                       id: "user-001"
 *                       name: "Admin Farmanesia"
 *                       email: "admin@farmanesia.com"
 *                       role: "pharmacist"
 *                       permissions: ["finance:read", "finance:write", "inventory:read", "inventory:write"]
 *                       branchId: "branch-001"
 *                       lastLogin: "2025-04-30T08:15:00Z"
 *                     token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6InVzZXItMDAxIiwiZW1haWwiOiJhZG1pbkBmYXJtYW5lc2lhLmNvbSIsInJvbGUiOiJwaGFybWFjaXN0IiwiaWF0IjoxNjE0MzQ2MjAxLCJleHAiOjE2MTQ0MzI2MDF9.0y-KAbS0BoU15VELrtv1X8Ac4DJM4N6Aqp8lQ"
 *       400:
 *         description: Invalid credentials or validation error
 *         content:
 *           application/json:
 *             examples:
 *               invalid:
 *                 value:
 *                   success: false
 *                   message: "Invalid credentials"
 *               validation:
 *                 value:
 *                   success: false
 *                   message: "Validation error"
 *                   errors: ["Email is required", "Password is required"]
 *       500:
 *         description: Server error
 *
 * /auth/me:
 *   get:
 *     summary: Get current user information
 *     tags: [Authentication]
 *     description: Get the current authenticated user's information
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current user information
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *             examples:
 *               success:
 *                 value:
 *                   data:
 *                     id: "user-001"
 *                     name: "Admin Farmanesia"
 *                     email: "admin@farmanesia.com"
 *                     role: "pharmacist"
 *                     permissions: ["finance:read", "finance:write", "inventory:read", "inventory:write"]
 *                     branchId: "branch-001"
 *                     lastLogin: "2025-04-30T08:15:00Z"
 *       401:
 *         description: Unauthorized, token is missing or invalid
 *       500:
 *         description: Server error
 *
 * /auth/logout:
 *   post:
 *     summary: Logout user
 *     tags: [Authentication]
 *     description: Invalidate the current session token
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Logout successful
 *         content:
 *           application/json:
 *             examples:
 *               success:
 *                 value:
 *                   success: true
 *                   message: "Logged out successfully"
 *       401:
 *         description: Unauthorized, token is missing or invalid
 *       500:
 *         description: Server error
 *
 * /auth/forgot-password:
 *   post:
 *     summary: Request password reset
 *     tags: [Authentication]
 *     description: Send a password reset email to the specified address
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ForgotPasswordInput'
 *     responses:
 *       200:
 *         description: Password reset email sent
 *         content:
 *           application/json:
 *             examples:
 *               success:
 *                 value:
 *                   success: true
 *                   message: "Password reset instructions sent to your email"
 *       400:
 *         description: Invalid email or validation error
 *       500:
 *         description: Server error
 *
 * /auth/reset-password:
 *   post:
 *     summary: Reset password
 *     tags: [Authentication]
 *     description: Reset password using token from reset email
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ResetPasswordInput'
 *     responses:
 *       200:
 *         description: Password reset successful
 *         content:
 *           application/json:
 *             examples:
 *               success:
 *                 value:
 *                   success: true
 *                   message: "Password reset successful"
 *       400:
 *         description: Invalid token, passwords don't match, or validation error
 *         content:
 *           application/json:
 *             examples:
 *               invalid_token:
 *                 value:
 *                   success: false
 *                   message: "Invalid or expired token"
 *               password_mismatch:
 *                 value:
 *                   success: false
 *                   message: "Passwords do not match"
 *               validation:
 *                 value:
 *                   success: false
 *                   message: "Validation error"
 *                   errors: ["Password must be at least 8 characters"]
 *       500:
 *         description: Server error
 */
