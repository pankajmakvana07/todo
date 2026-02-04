const Expense = require("../models/Expense");
const { fn, col } = require("sequelize");

// Get all expenses for authenticated user
exports.getAllExpenses = async (req, res) => {
  try {
    const expenses = await Expense.findAll({
      where: { userId: req.userId },
      order: [["createdAt", "DESC"]],
    });

    const totalAmount = expenses.reduce((sum, exp) => sum + parseFloat(exp.amount), 0);

    res.status(200).json({
      expenses: expenses.map((expense) => ({
        id: expense.id,
        amount: expense.amount,
        date: expense.date,
        description: expense.description,
        category: expense.category,
        createdAt: expense.createdAt,
      })),
      totalAmount,
    });
  } catch (error) {
    console.error("Get expenses error:", error);
    res
      .status(500)
      .json({ message: error.message || "Failed to fetch expenses" });
  }
};

// Create new expense
exports.createExpense = async (req, res) => {
  try {
    const { amount, date, description, category } = req.body;

    // Validation
    if (!amount || !date || !description || !category) {
      return res.status(400).json({
        message: "Amount, date, description, and category are required",
      });
    }

    if (amount <= 0) {
      return res
        .status(400)
        .json({ message: "Amount must be greater than 0" });
    }

    const newExpense = await Expense.create({
      amount,
      date,
      description,
      category,
      userId: req.userId,
    });

    res.status(201).json({
      message: "Expense created successfully",
      expense: {
        id: newExpense.id,
        amount: newExpense.amount,
        date: newExpense.date,
        description: newExpense.description,
        category: newExpense.category,
        createdAt: newExpense.createdAt,
      },
    });
  } catch (error) {
    console.error("Create expense error:", error);
    res
      .status(500)
      .json({ message: error.message || "Failed to create expense" });
  }
};

// Update expense
exports.updateExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, date, description, category } = req.body;

    const existingExpense = await Expense.findByPk(id);

    if (!existingExpense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    if (existingExpense.userId !== req.userId) {
      return res
        .status(403)
        .json({ message: "Not authorized to update this expense" });
    }

    if (amount !== undefined) {
      if (amount <= 0) {
        return res
          .status(400)
          .json({ message: "Amount must be greater than 0" });
      }
      existingExpense.amount = amount;
    }
    if (date) existingExpense.date = date;
    if (description) existingExpense.description = description;
    if (category) existingExpense.category = category;

    await existingExpense.save();

    res.status(200).json({
      message: "Expense updated successfully",
      expense: {
        id: existingExpense.id,
        amount: existingExpense.amount,
        date: existingExpense.date,
        description: existingExpense.description,
        category: existingExpense.category,
        createdAt: existingExpense.createdAt,
      },
    });
  } catch (error) {
    console.error("Update expense error:", error);
    res
      .status(500)
      .json({ message: error.message || "Failed to update expense" });
  }
};

// Delete expense
exports.deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;

    const expense = await Expense.findByPk(id);

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    if (expense.userId !== req.userId) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete this expense" });
    }

    await Expense.destroy({ where: { id } });

    res.status(200).json({ message: "Expense deleted successfully" });
  } catch (error) {
    console.error("Delete expense error:", error);
    res
      .status(500)
      .json({ message: error.message || "Failed to delete expense" });
  }
};
