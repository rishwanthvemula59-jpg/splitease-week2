import express from "express";
import mongoose from "mongoose";
import Expense from "../models/Expense.js";
import Person from "../models/Person.js";

const router = express.Router();

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function validateExpenseInput({ description, amount, paidBy, date }) {
  const cleanDescription = typeof description === "string" ? description.trim() : "";
  if (!cleanDescription) {
    return { error: "Description is required." };
  }

  const parsedAmount =
    amount === "" || amount === null || amount === undefined || typeof amount === "boolean"
      ? NaN
      : Number(amount);

  if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
    return { error: "Amount must be a number greater than 0." };
  }

  const cleanPaidBy = typeof paidBy === "string" ? paidBy.trim() : "";
  if (!cleanPaidBy) {
    return { error: "paidBy is required." };
  }

  const person = await Person.findOne({
    name: { $regex: `^${escapeRegex(cleanPaidBy)}$`, $options: "i" },
  });
  if (!person) {
    return { error: `Unknown person "${cleanPaidBy}". Add them to the group first.` };
  }

  let parsedDate;
  if (date !== undefined && date !== null && date !== "") {
    parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) {
      return { error: "Invalid date." };
    }
  }

  return {
    data: {
      description: cleanDescription,
      amount: parsedAmount,
      paidBy: person.name,
      ...(parsedDate ? { date: parsedDate } : {}),
    },
  };
}

// GET /api/expenses - List all expenses, newest first
router.get("/", async (req, res, next) => {
  try {
    const expenses = await Expense.find().sort({ date: -1, createdAt: -1 });
    res.status(200).json(expenses);
  } catch (err) {
    next(err);
  }
});

// POST /api/expenses - Add an expense
router.post("/", async (req, res, next) => {
  try {
    const { description, amount, paidBy, date } = req.body ?? {};
    const { error, data } = await validateExpenseInput({ description, amount, paidBy, date });

    if (error) {
      return res.status(400).json({ error });
    }

    const expense = await Expense.create(data);
    res.status(201).json(expense);
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ error: err.message });
    }
    next(err);
  }
});

// PUT /api/expenses/:id - Edit an expense
router.put("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid expense id." });
    }

    const existing = await Expense.findById(id);
    if (!existing) {
      return res.status(404).json({ error: "Expense not found." });
    }

    const body = req.body ?? {};
    const merged = {
      description: body.description !== undefined ? body.description : existing.description,
      amount: body.amount !== undefined ? body.amount : existing.amount,
      paidBy: body.paidBy !== undefined ? body.paidBy : existing.paidBy,
      date: body.date !== undefined ? body.date : existing.date,
    };

    const { error, data } = await validateExpenseInput(merged);
    if (error) {
      return res.status(400).json({ error });
    }

    existing.description = data.description;
    existing.amount = data.amount;
    existing.paidBy = data.paidBy;
    if (data.date) {
      existing.date = data.date;
    }

    const updated = await existing.save();
    res.status(200).json(updated);
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ error: err.message });
    }
    next(err);
  }
});

// DELETE /api/expenses/:id - Delete an expense
router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid expense id." });
    }

    const deleted = await Expense.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: "Expense not found." });
    }

    res.status(200).json({
      message: "Expense deleted.",
      deletedExpense: deleted,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
