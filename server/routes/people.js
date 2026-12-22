import express from "express";
import mongoose from "mongoose";
import Person from "../models/Person.js";
import Expense from "../models/Expense.js";

const router = express.Router();

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// GET /api/people - List all people
router.get("/", async (req, res, next) => {
  try {
    const people = await Person.find().sort({ createdAt: 1 });
    res.status(200).json(people);
  } catch (err) {
    next(err);
  }
});

// POST /api/people - Add a person (reject duplicates)
router.post("/", async (req, res, next) => {
  try {
    const rawName = req.body?.name;
    const name = typeof rawName === "string" ? rawName.trim() : "";

    if (!name) {
      return res.status(400).json({ error: "Person name is required." });
    }

    const existing = await Person.findOne({
      name: { $regex: `^${escapeRegex(name)}$`, $options: "i" },
    });
    if (existing) {
      return res.status(400).json({ error: `"${name}" is already in the group.` });
    }

    const person = await Person.create({ name });
    res.status(201).json(person);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: "That person is already in the group." });
    }
    if (err.name === "ValidationError") {
      return res.status(400).json({ error: err.message });
    }
    next(err);
  }
});

// DELETE /api/people/:id - Remove a person and their expenses
router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid person id." });
    }

    const person = await Person.findById(id);
    if (!person) {
      return res.status(404).json({ error: "Person not found." });
    }

    const deletedExpenses = await Expense.deleteMany({ paidBy: person.name });
    await person.deleteOne();

    res.status(200).json({
      message: "Person and their expenses deleted.",
      deletedPerson: person,
      deletedExpensesCount: deletedExpenses.deletedCount,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
