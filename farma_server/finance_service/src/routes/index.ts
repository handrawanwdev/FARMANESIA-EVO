import { Router } from 'express';
import incomeRouter from "../resources/income/income.routes";
import expenseRouter from "../resources/expense/expense.routes";

const router = Router();

// Add more routes here as needed
router.use("/income",incomeRouter);
router.use("/expense", expenseRouter);

export default router;
