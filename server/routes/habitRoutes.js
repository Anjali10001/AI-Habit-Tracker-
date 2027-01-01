import express from "express";
import Habit from "../models/Habit.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

function toLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function computeStreaks(completedDates = []) {
  if (!completedDates.length) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  const dateSet = new Set(completedDates);
  const today = new Date();
  const todayKey = toLocalDateKey(today);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = toLocalDateKey(yesterday);

  let currentStreak = 0;
  if (dateSet.has(todayKey) || dateSet.has(yesterdayKey)) {
    const cursor = new Date(today);
    if (!dateSet.has(todayKey)) {
      cursor.setDate(cursor.getDate() - 1);
    }

    while (dateSet.has(toLocalDateKey(cursor))) {
      currentStreak++;
      cursor.setDate(cursor.getDate() - 1);
    }
  }

  const sorted = [...dateSet].sort();
  let longestStreak = 1;
  let run = 1;

  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(`${sorted[i - 1]}T00:00:00Z`);
    const curr = new Date(`${sorted[i]}T00:00:00Z`);
    const diffDays = Math.round((curr - prev) / 86400000);

    if (diffDays === 1) {
      run++;
      if (run > longestStreak) longestStreak = run;
    } else {
      run = 1;
    }
  }

  return { currentStreak, longestStreak };
}

function formatHabit(habit) {
  const obj = habit.toObject ? habit.toObject() : habit;
  const { currentStreak, longestStreak } = computeStreaks(obj.completedDates || []);
  return {
    ...obj,
    currentStreak,
    longestStreak,
  };
}

router.get("/", requireAuth, async (req, res) => {
  try {
    const habits = await Habit.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(habits.map(formatHabit));
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch habits" });
  }
});

router.post("/", requireAuth, async (req, res) => {
  try {
    const { title, category, color } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Habit title is required" });
    }

    const habit = await Habit.create({
      userId: req.userId,
      title: title.trim(),
      category: category || "General",
      color: color || "#10b981",
      completedDates: [],
    });

    res.status(201).json(formatHabit(habit));
  } catch (err) {
    res.status(500).json({ message: "Failed to create habit" });
  }
});

router.patch("/:id/toggle", requireAuth, async (req, res) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, userId: req.userId });
    if (!habit) {
      return res.status(404).json({ message: "Habit not found" });
    }

    const dateKey =
      typeof req.body?.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(req.body.date)
        ? req.body.date
        : toLocalDateKey();

    const exists = habit.completedDates.includes(dateKey);
    if (exists) {
      habit.completedDates = habit.completedDates.filter((d) => d !== dateKey);
    } else {
      habit.completedDates.push(dateKey);
    }

    await habit.save();
    res.json(formatHabit(habit));
  } catch (err) {
    res.status(500).json({ message: "Failed to toggle habit" });
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const deleted = await Habit.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });
    if (!deleted) {
      return res.status(404).json({ message: "Habit not found" });
    }
    res.json({ message: "Habit deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete habit" });
  }
});

export { toLocalDateKey, computeStreaks };
export default router;