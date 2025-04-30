/**
 * @swagger
 * /integration/settings:
 *   get:
 *     summary: Get all integrations
 *     tags: [Integration]
 *     description: Retrieve a list of all external system integrations
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [Payment Gateway, Tax Authority, Inventory, Shipping, ERP, Accounting, Other]
 *         description: Filter by integration type
 *       - in: query
 *         name: active
 *         schema:
 *           type: boolean
 *         description: Filter by active status
 *       - in: query
 *         name: syncFrequency
 *         schema:
 *           type: string
 *           enum: [Realtime, Hourly, Daily, Weekly, Monthly, Manual]
 *         description: Filter by synchronization frequency
 *     responses:
 *       200:
 *         description: A list of integrations
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Integration'
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 *
 *   post:
 *     summary: Create a new integration
 *     tags: [Integration]
 *     description: Add a new external system integration
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/IntegrationInput'
 *     responses:
 *       201:
 *         description: Integration created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/Integration'
 *                 message:
 *                   type: string
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 *
 * /integration/settings/{id}:
 *   get:
 *     summary: Get a specific integration
 *     tags: [Integration]
 *     description: Retrieve detailed information about a specific integration
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The integration ID
 *     responses:
 *       200:
 *         description: Detailed integration information
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/Integration'
 *       404:
 *         description: Integration not found
 *       500:
 *         description: Server error
 *
 *   put:
 *     summary: Update an integration
 *     tags: [Integration]
 *     description: Update an existing integration's information
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The integration ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/IntegrationInput'
 *     responses:
 *       200:
 *         description: Integration updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/Integration'
 *                 message:
 *                   type: string
 *       400:
 *         description: Invalid request
 *       404:
 *         description: Integration not found
 *       500:
 *         description: Server error
 *
 *   delete:
 *     summary: Delete an integration
 *     tags: [Integration]
 *     description: Delete an integration from the system
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The integration ID
 *     responses:
 *       200:
 *         description: Integration deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       404:
 *         description: Integration not found
 *       500:
 *         description: Server error
 *
 * /integration/settings/{id}/toggle:
 *   patch:
 *     summary: Toggle integration active status
 *     tags: [Integration]
 *     description: Activate or deactivate an integration
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The integration ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/IntegrationToggleInput'
 *     responses:
 *       200:
 *         description: Integration status toggled successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/Integration'
 *                 message:
 *                   type: string
 *       400:
 *         description: Invalid request
 *       404:
 *         description: Integration not found
 *       500:
 *         description: Server error
 *
 * /integration/settings/{id}/sync:
 *   post:
 *     summary: Manually sync an integration
 *     tags: [Integration]
 *     description: Trigger a manual synchronization with the external system
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The integration ID
 *     responses:
 *       200:
 *         description: Synchronization initiated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/IntegrationSyncResult'
 *                 message:
 *                   type: string
 *       400:
 *         description: Integration is not active
 *       404:
 *         description: Integration not found
 *       500:
 *         description: Server error
 *
 * /integration/settings/types:
 *   get:
 *     summary: Get all integration types
 *     tags: [Integration]
 *     description: Retrieve a list of all available integration types
 *     responses:
 *       200:
 *         description: A list of integration types
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: string
 *                     enum: [Payment Gateway, Tax Authority, Inventory, Shipping, ERP, Accounting, Other]
 *       500:
 *         description: Server error
 */
