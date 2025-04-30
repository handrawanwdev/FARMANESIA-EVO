/**
 * @swagger
 * components:
 *   schemas:
 *     Currency:
 *       type: object
 *       required:
 *         - id
 *         - code
 *         - name
 *         - symbol
 *         - exchangeRate
 *       properties:
 *         id:
 *           type: string
 *           description: The auto-generated ID of the currency
 *         code:
 *           type: string
 *           description: The currency code (e.g., IDR, USD)
 *         name:
 *           type: string
 *           description: The name of the currency
 *         symbol:
 *           type: string
 *           description: The symbol of the currency
 *         exchangeRate:
 *           type: number
 *           description: Exchange rate relative to the base currency
 *         isDefault:
 *           type: boolean
 *           description: Whether this is the default currency
 *         lastUpdated:
 *           type: string
 *           format: date-time
 *           description: The date and time when the exchange rate was last updated
 *       example:
 *         id: "1"
 *         code: "IDR"
 *         name: "Indonesian Rupiah"
 *         symbol: "Rp"
 *         exchangeRate: 1
 *         isDefault: true
 *         lastUpdated: "2025-04-30T10:30:00Z"
 *     
 *     CurrencyInput:
 *       type: object
 *       required:
 *         - code
 *         - name
 *         - symbol
 *         - exchangeRate
 *       properties:
 *         code:
 *           type: string
 *           description: The currency code (e.g., IDR, USD)
 *         name:
 *           type: string
 *           description: The name of the currency
 *         symbol:
 *           type: string
 *           description: The symbol of the currency
 *         exchangeRate:
 *           type: number
 *           description: Exchange rate relative to the base currency
 *         isDefault:
 *           type: boolean
 *           description: Whether this is the default currency
 *
 *     CurrencyConversion:
 *       type: object
 *       required:
 *         - amount
 *         - fromCurrency
 *         - toCurrency
 *       properties:
 *         amount:
 *           type: number
 *           description: The amount to convert
 *         fromCurrency:
 *           type: string
 *           description: The source currency code
 *         toCurrency:
 *           type: string
 *           description: The target currency code
 *
 *     CurrencyConversionResult:
 *       type: object
 *       properties:
 *         originalAmount:
 *           type: number
 *           description: The original amount
 *         convertedAmount:
 *           type: number
 *           description: The converted amount
 *         fromCurrency:
 *           type: string
 *           description: The source currency code
 *         toCurrency:
 *           type: string
 *           description: The target currency code
 *         exchangeRate:
 *           type: number
 *           description: The exchange rate used for conversion
 *         timestamp:
 *           type: string
 *           format: date-time
 *           description: The timestamp of the conversion
 */
