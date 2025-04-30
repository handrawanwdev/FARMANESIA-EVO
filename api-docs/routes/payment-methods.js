/**
 * @swagger
 * /payment-methods:
 *   get:
 *     summary: Get all payment methods
 *     tags: [Payment Methods]
 *     description: Retrieve a list of all payment methods
 *     parameters:
 *       - in: query
 *         name: active
 *         schema:
 *           type: boolean
 *         description: Filter by active status (true/false)
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [Cash, Card, Bank Transfer, E-Wallet, QRIS, BNPL, Other]
 *         description: Filter by payment method type
 *     responses:
 *       200:
 *         description: A list of payment methods
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/PaymentMethod'
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 *
 *   post:
 *     summary: Create a new payment method
 *     tags: [Payment Methods]
 *     description: Add a new payment method to the system
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PaymentMethodInput'
 *     responses:
 *       201:
 *         description: Payment method created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/PaymentMethod'
 *                 message:
 *                   type: string
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 *
 * /payment-methods/{id}:
 *   get:
 *     summary: Get a specific payment method
 *     tags: [Payment Methods]
 *     description: Retrieve detailed information about a specific payment method
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The payment method ID
 *     responses:
 *       200:
 *         description: Detailed payment method information
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/PaymentMethod'
 *       404:
 *         description: Payment method not found
 *       500:
 *         description: Server error
 *
 *   put:
 *     summary: Update a payment method
 *     tags: [Payment Methods]
 *     description: Update an existing payment method's information
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The payment method ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PaymentMethodInput'
 *     responses:
 *       200:
 *         description: Payment method updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/PaymentMethod'
 *                 message:
 *                   type: string
 *       400:
 *         description: Invalid request
 *       404:
 *         description: Payment method not found
 *       500:
 *         description: Server error
 *
 *   delete:
 *     summary: Delete a payment method
 *     tags: [Payment Methods]
 *     description: Delete a payment method from the system
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The payment method ID
 *     responses:
 *       200:
 *         description: Payment method deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       400:
 *         description: Cannot delete a system payment method
 *       404:
 *         description: Payment method not found
 *       500:
 *         description: Server error
 *
 * /payment-methods/{id}/toggle:
 *   patch:
 *     summary: Toggle payment method active status
 *     tags: [Payment Methods]
 *     description: Activate or deactivate a payment method
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The payment method ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PaymentMethodToggleInput'
 *     responses:
 *       200:
 *         description: Payment method status toggled successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/PaymentMethod'
 *                 message:
 *                   type: string
 *       400:
 *         description: Invalid request
 *       404:
 *         description: Payment method not found
 *       500:
 *         description: Server error
 *
 * /payment-methods/types:
 *   get:
 *     summary: Get all payment method types
 *     tags: [Payment Methods]
 *     description: Retrieve a list of all available payment method types
 *     responses:
 *       200:
 *         description: A list of payment method types
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: string
 *                     enum: [Cash, Card, Bank Transfer, E-Wallet, QRIS, BNPL, Other]
 *       500:
 *         description: Server error
 */
