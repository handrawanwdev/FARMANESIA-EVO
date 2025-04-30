/**
 * @swagger
 * /currency:
 *   get:
 *     summary: Get all currencies
 *     tags: [Currency]
 *     description: Retrieve a list of all currencies in the system
 *     parameters:
 *       - in: query
 *         name: includeInactive
 *         schema:
 *           type: boolean
 *         description: Whether to include inactive currencies in the response
 *     responses:
 *       200:
 *         description: A list of currencies
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Currency'
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 *
 *   post:
 *     summary: Create a new currency
 *     tags: [Currency]
 *     description: Add a new currency to the system
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CurrencyInput'
 *     responses:
 *       201:
 *         description: Currency created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/Currency'
 *                 message:
 *                   type: string
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 *
 * /currency/{id}:
 *   get:
 *     summary: Get a specific currency by ID
 *     tags: [Currency]
 *     description: Retrieve detailed information about a specific currency
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The currency ID
 *     responses:
 *       200:
 *         description: Detailed currency information
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/Currency'
 *       404:
 *         description: Currency not found
 *       500:
 *         description: Server error
 *
 *   put:
 *     summary: Update a currency
 *     tags: [Currency]
 *     description: Update an existing currency's information
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The currency ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CurrencyInput'
 *     responses:
 *       200:
 *         description: Currency updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/Currency'
 *                 message:
 *                   type: string
 *       400:
 *         description: Invalid request
 *       404:
 *         description: Currency not found
 *       500:
 *         description: Server error
 *
 *   delete:
 *     summary: Delete a currency
 *     tags: [Currency]
 *     description: Delete a currency from the system
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The currency ID
 *     responses:
 *       200:
 *         description: Currency deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       400:
 *         description: Cannot delete the default currency
 *       404:
 *         description: Currency not found
 *       500:
 *         description: Server error
 *
 * /currency/default:
 *   put:
 *     summary: Set a currency as default
 *     tags: [Currency]
 *     description: Set a specific currency as the system default
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               currencyId:
 *                 type: string
 *             required:
 *               - currencyId
 *     responses:
 *       200:
 *         description: Default currency updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/Currency'
 *                 message:
 *                   type: string
 *       400:
 *         description: Invalid request
 *       404:
 *         description: Currency not found
 *       500:
 *         description: Server error
 *
 * /currency/convert:
 *   post:
 *     summary: Convert between currencies
 *     tags: [Currency]
 *     description: Convert an amount from one currency to another
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CurrencyConversion'
 *     responses:
 *       200:
 *         description: Conversion successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/CurrencyConversionResult'
 *       400:
 *         description: Invalid request or currencies not found
 *       500:
 *         description: Server error
 */
