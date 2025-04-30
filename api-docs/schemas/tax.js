/**
 * @swagger
 * components:
 *   schemas:
 *     TaxTransaction:
 *       type: object
 *       required:
 *         - id
 *         - transactionId
 *         - date
 *         - type
 *         - taxableAmount
 *         - taxAmount
 *       properties:
 *         id:
 *           type: string
 *           description: The auto-generated ID of the tax transaction
 *         transactionId:
 *           type: string
 *           description: The ID of the related transaction
 *         date:
 *           type: string
 *           format: date-time
 *           description: The date of the transaction
 *         type:
 *           type: string
 *           enum: [Sale, Purchase, Income, Expense, Other]
 *           description: The type of transaction
 *         description:
 *           type: string
 *           description: Description of the transaction
 *         taxableAmount:
 *           type: number
 *           description: The taxable amount
 *         taxAmount:
 *           type: number
 *           description: The tax amount
 *         taxRate:
 *           type: number
 *           description: The tax rate applied (percentage)
 *         status:
 *           type: string
 *           enum: [Pending, Processed, Reported, Paid]
 *           description: The status of the tax transaction
 *         reportedIn:
 *           type: string
 *           description: The tax report this transaction was included in
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: The date and time when the record was created
 *       example:
 *         id: "1"
 *         transactionId: "INV-20250430-001"
 *         date: "2025-04-30T10:30:00Z"
 *         type: "Sale"
 *         description: "Medicine sale with VAT"
 *         taxableAmount: 1000000
 *         taxAmount: 110000
 *         taxRate: 11
 *         status: "Processed"
 *         reportedIn: "Q2-2025"
 *         createdAt: "2025-04-30T10:30:00Z"
 *     
 *     TaxEmployee:
 *       type: object
 *       required:
 *         - id
 *         - name
 *         - taxId
 *       properties:
 *         id:
 *           type: string
 *           description: The employee ID
 *         name:
 *           type: string
 *           description: The employee name
 *         taxId:
 *           type: string
 *           description: The employee tax ID (NPWP)
 *         position:
 *           type: string
 *           description: The employee position
 *         department:
 *           type: string
 *           description: The employee department
 *         salary:
 *           type: number
 *           description: The employee monthly salary
 *         allowances:
 *           type: number
 *           description: Monthly allowances
 *         deductions:
 *           type: number
 *           description: Monthly deductions
 *         taxableIncome:
 *           type: number
 *           description: Monthly taxable income
 *         annualTax:
 *           type: number
 *           description: Estimated annual tax
 *         monthlyTax:
 *           type: number
 *           description: Monthly tax withheld
 *       example:
 *         id: "EMP001"
 *         name: "Budi Santoso"
 *         taxId: "12.345.678.9-123.000"
 *         position: "Pharmacist"
 *         department: "Pharmacy"
 *         salary: 8000000
 *         allowances: 1500000
 *         deductions: 500000
 *         taxableIncome: 9000000
 *         annualTax: 7200000
 *         monthlyTax: 600000
 *     
 *     TaxPayment:
 *       type: object
 *       required:
 *         - id
 *         - type
 *         - amount
 *         - date
 *       properties:
 *         id:
 *           type: string
 *           description: The payment ID
 *         type:
 *           type: string
 *           enum: [PPN, PPh21, PPh23, PPh Badan]
 *           description: The type of tax
 *         description:
 *           type: string
 *           description: Payment description
 *         amount:
 *           type: number
 *           description: Payment amount
 *         date:
 *           type: string
 *           format: date
 *           description: Payment date
 *         period:
 *           type: string
 *           description: Tax period (e.g., "Apr 2025" or "Q1 2025")
 *         paymentMethod:
 *           type: string
 *           description: Method of payment
 *         referenceNumber:
 *           type: string
 *           description: Reference/receipt number
 *         status:
 *           type: string
 *           enum: [Pending, Completed, Failed]
 *           description: Payment status
 *       example:
 *         id: "TAX-PPN-20250430"
 *         type: "PPN"
 *         description: "PPN payment for April 2025"
 *         amount: 5500000
 *         date: "2025-04-30"
 *         period: "Apr 2025"
 *         paymentMethod: "Bank Transfer"
 *         referenceNumber: "NTPN-123456789"
 *         status: "Completed"
 *     
 *     TaxSummary:
 *       type: object
 *       properties:
 *         taxType:
 *           type: string
 *           enum: [PPN, PPh21, PPh23, PPh Badan]
 *           description: Type of tax
 *         period:
 *           type: string
 *           description: Summary period (month, quarter, or year)
 *         totalTaxable:
 *           type: number
 *           description: Total taxable amount
 *         totalTax:
 *           type: number
 *           description: Total tax amount
 *         taxRate:
 *           type: number
 *           description: Applied tax rate (percentage)
 *         taxPaid:
 *           type: number
 *           description: Amount already paid
 *         taxDue:
 *           type: number
 *           description: Amount still due
 *         status:
 *           type: string
 *           enum: [Pending, Partially Paid, Paid, Overdue]
 *           description: Payment status
 *         dueDate:
 *           type: string
 *           format: date
 *           description: Due date for payment
 *       example:
 *         taxType: "PPN"
 *         period: "Apr 2025"
 *         totalTaxable: 50000000
 *         totalTax: 5500000
 *         taxRate: 11
 *         taxPaid: 5500000
 *         taxDue: 0
 *         status: "Paid"
 *         dueDate: "2025-05-20"
 */
