const { Op } = require('sequelize');
const { Expenses, sequelize, User } = require('../models/index');
const { predictExpenseCategory } = require('./geminiService');

const addNewExpense = async ({ infoOf, description, amount, date, category, currUserId }) => {

    const finalCategory = infoOf === 'SALARY'
        ? 'Salary' : (category?.trim() ? category.trim() : await predictExpenseCategory(description));


    const amountInt = Number(amount);

    // find recent row
    const lastExp = await Expenses.findOne({
        where: { userId: currUserId },
        order: [['createdAt', 'DESC']],
        raw: true
    });

    const lastTotalExp = lastExp ? Number(lastExp.totalExp) : 0;
    const lastTotalIncome = lastExp ? Number(lastExp.totalIncome) : 0;

    let updatedTotalExp;
    let updatedTotalIncome;

    if (infoOf === 'EXPENSE') {
        updatedTotalExp = lastTotalExp + amountInt;
        updatedTotalIncome = lastTotalIncome - amountInt;
    } else {
        updatedTotalIncome = (amountInt + lastTotalIncome);
        updatedTotalExp = lastTotalExp;
    }

    const response = await Expenses.create({
        infoOf,
        description,
        amount: amountInt,
        date,
        category: finalCategory,
        userId: currUserId,
        totalExp: updatedTotalExp,
        totalIncome: updatedTotalIncome
    });

    return response;
};

const fetchAllexpenses = async ({ currUserId, page, limit, search }) => {
    let limitNum = Number(limit) || 10;
    const pageNum = Number(page) || 1;
    let offsetValue = (pageNum * limitNum) - limitNum;

    // Fetching data according to the limit
    let whereClause = { userId: currUserId };

    if (search && search.trim() !== "") {
        limitNum = 100;
        offsetValue = 0;
        whereClause = {
            userId: currUserId,
            [Op.or]: [
                {
                    description: {
                        [Op.iLike]: `%${search.trim()}%`
                    }
                },
                {
                    category: {
                        [Op.iLike]: `%${search.trim()}%`
                    }
                }
            ]
        };
    }

    const { rows: expenses, count: totalItems } = await Expenses.findAndCountAll({
        where: whereClause,
        limit: limitNum,
        offset: offsetValue,
        order: [['createdAt', 'DESC']]
    });

    const totalPages = Math.ceil(totalItems / limitNum) || 1;

    // Finding recent expense data
    const latestRecord = await Expenses.findOne({
        where: { userId: currUserId },
        order: [['createdAt', 'DESC']]
    });

    const totalExpense = latestRecord ? latestRecord.totalExp : 0;
    const totalIncome = latestRecord ? latestRecord.totalIncome : 0;

    // Fetching top-3 expense
    const topThreeLeader = await Expenses.findAll({
        attributes: [
            'userId',
            [sequelize.fn('SUM', sequelize.col('Expenses.amount')), 'totalAmount']
        ],
        include: [
            {
                model: User,
                as: 'User',
                attributes: ['id', 'name'],
            }
        ],
        where: {
            infoOf: 'EXPENSE'
        },
        group: ['Expenses.userId', 'User.id', 'User.name'],
        order: [[sequelize.fn('SUM', sequelize.col('Expenses.amount')), 'DESC']],
        limit: 3,
        raw: true,
        nest: true
    });

    return {
        expenses: expenses || [],
        totalPages: totalPages,
        totalItems: totalItems,
        totalExpense: totalExpense,
        totalIncome: totalIncome,
        topLeaders: topThreeLeader || []
    };
};

const categorizedData = async (currUserId) => {
    let whereClause = { userId: currUserId, infoOf: 'EXPENSE' };
    let dailyData;
    let monthlyData;
    let YearlyData;

    monthlyData = await Expenses.findAll({
        where: whereClause,
        attributes: [
            [sequelize.fn('DATE', sequelize.col('createdAt')), 'Date'],
            [sequelize.fn("SUM", sequelize.col('amount')), 'Monthly Expense'],
            [sequelize.fn("COUNT", sequelize.col('id')), "Expense Count"]
        ],
        group: [sequelize.fn('DATE', sequelize.col('createdAt'))],
        order: [[sequelize.fn('DATE', sequelize.col('createdAt')), "DESC"]]
    });
    return monthlyData;
}


const removeExpAndUpdate = async ({ id, currUserId }) => {
    const expenseToDelete = await Expenses.findOne({
        where: {
            id: id,
            userId: currUserId
        }
    });

    if (!expenseToDelete) return false;

    const { amount, infoOf } = expenseToDelete;
    const numAmount = Number(amount);
    const isExpense = infoOf?.toLowerCase() === 'expense';

    const subsequentRowsCondition = {
        userId: currUserId,
        id: { [Op.gt]: expenseToDelete.id }
    };

    if (isExpense) {
        await Expenses.decrement('totalExp', {
            by: numAmount,
            where: subsequentRowsCondition
        });
        await Expenses.increment('totalIncome', {
            by: numAmount,
            where: subsequentRowsCondition
        });
    }
    else {

        await Expenses.decrement('totalIncome', {
            by: numAmount,
            where: subsequentRowsCondition
        });
    }

    const deleteCount = await Expenses.destroy({
        where: {
            id: id,
            userId: currUserId
        }
    });
    
    return deleteCount > 0;
}


const updateExpAndRecalculate = async ({
    id,
    currUserId,
    infoOf,
    description,
    amount,
    date,
    category
}) => {
    const existingRecord = await Expenses.findOne({
        where: { id, userId: currUserId }
    });

    if (!existingRecord) return null;

    const oldAmount = Number(existingRecord.amount);
    const oldIsExpense = existingRecord.infoOf?.toUpperCase() === 'EXPENSE';

    const newInfoOf = (infoOf ?? existingRecord.infoOf).toUpperCase();
    const newAmount = amount !== undefined ? Number(amount) : oldAmount;
    const newIsExpense = newInfoOf === 'EXPENSE';

    const finalCategory = newInfoOf === 'SALARY'
        ? 'Salary'
        : (category?.trim() || existingRecord.category);

    // Old value effect calculation
    const oldExpEffect = oldIsExpense ? oldAmount : 0;
    const oldIncomeEffect = oldIsExpense ? -oldAmount : oldAmount;

    // new vlue effect calculate
    const newExpEffect = newIsExpense ? newAmount : 0;
    const newIncomeEffect = newIsExpense ? -newAmount : newAmount;

    // Net difference  (New - old)
    const expDiff = newExpEffect - oldExpEffect;
    const incomeDiff = newIncomeEffect - oldIncomeEffect;

    // Current and next rows
    const rowsToUpdateCondition = {
        userId: currUserId,
        id: { [Op.gte]: existingRecord.id }
    };

    if (expDiff !== 0) {
        await Expenses.increment('totalExp', {
            by: expDiff,
            where: rowsToUpdateCondition
        });
    }

    if (incomeDiff !== 0) {
        await Expenses.increment('totalIncome', {
            by: incomeDiff,
            where: rowsToUpdateCondition
        });
    }

    // 5. Current row update
    await existingRecord.update({
        infoOf: newInfoOf,
        description: description ?? existingRecord.description,
        amount: newAmount,
        date: date ?? existingRecord.date,
        category: finalCategory
    });

    return existingRecord;
};

module.exports = {
    addNewExpense,
    fetchAllexpenses,
    categorizedData,
    removeExpAndUpdate,
    updateExpAndRecalculate
};
