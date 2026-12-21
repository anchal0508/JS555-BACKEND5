const auth = require('../middleware/auth');

const router = require('express').Router();
const { addexpense, deleteExpense, updateExpense, getAllExpenses, getReport } = require('../controller/expenseController');
const validation = require('../middleware/formValidation');
const { addExpenseSchema } = require('../schemas/expenseSchema');
const { predictCategory } = require('../controller/expenseController');


router.post('/addexp', auth, validation(addExpenseSchema), addexpense);
router.delete('/delete-exp/:id', auth, deleteExpense);
router.put('/update/:id', auth, updateExpense);
router.get('/get-all-exp', auth, getAllExpenses);
router.get('/get-cat-report', auth, getReport);
router.post('/predict-category', predictCategory);

module.exports = router;