const { Expenses } = require('../models/index');
const { updateExpAndRecalculate, addNewExpense, fetchAllexpenses, categorizedData, removeExpAndUpdate } = require('../services/expenseServices');
const { predictExpenseCategory } = require('../services/geminiService');

const addexpense = async (req, res, next) => {
    try {
        const { infoOf, description, amount, date, category } = req.body;
        const currUserId = req.user.id;
        await addNewExpense({ infoOf, description, amount, date, category, currUserId });
        return res.status(201).json({
            success: true,
            message: `new ${infoOf} has been added successfully...!`
        })
    } catch (error) {
        console.log('------', error.message);
        next(error);
    }
}

const deleteExpense = async (req, res, next) => {
    try {
        const { id } = req.params;
        const currUserId = req.user.id;
        const isDeleted = await removeExpAndUpdate({ id, currUserId });

        if (!isDeleted) {
            return res.status(404).json({
                success: false,
                message: "Expense not found or Unauthorized!"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Expense Deleted Successfully!"
        });

    } catch (error) {
        console.log(error.message);
        next(error);
    }
}

const updateExpense = async (req, res, next) => {
  try {
    const { id } = req.params;
    const currUserId = req.user.id;
    const { infoOf, description, amount, date, category } = req.body;

    const updatedRecord = await updateExpAndRecalculate({
      id,
      currUserId,
      infoOf,
      description,
      amount,
      date,
      category,
    });

    if (!updatedRecord) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found or Unauthorized!',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Expense Updated Successfully!',
      data: updatedRecord,
    });
  } catch (error) {
    console.log('Update Error:', error.message);
    next(error);
  }
};

const getAllExpenses = async (req, res, next) => {
    try {
        const currUserId = req.user.id;
        const { page, limit, search } = req.query;
        console.log(page, limit, currUserId, search, "000000000000");
        const response = await fetchAllexpenses({ currUserId, page, limit, search });
        return res.status(200).json({
            success: true,
            message: "All Expenses has beed received",
            expensesData: response
        })
    } catch (error) {
        console.log(error);
        next(error);
    }
}

const getReport = async (req, res, next) => {
    try {
        const currUserId = req.user.id;
        const response = await categorizedData(currUserId);
        return res.status(200).json({
            success: true,
            message: "Data Fetched successfully...",
            expCategorisedDetail: response
        });

    }
    catch (error) {
        console.log(error);
        next(error);
    }
}

const predictCategory = async (req, res, next) => {
    try {
        const { description } = req.body;

        if (!description || description.trim().length < 2) {
            return res.status(200).json({ success: true, category: '' });
        }

        const category = await predictExpenseCategory(description);

        return res.status(200).json({
            success: true,
            category
        });
    } catch (error) {
        next(error);
    }
};


module.exports = {
    addexpense,
    deleteExpense,
    updateExpense,
    getAllExpenses,
    getReport,
    predictCategory
}