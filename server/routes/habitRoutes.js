import express from 'express';
import Habit from '../models/Habit.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

function computeStreaks(dates) {
  if (!dates.length) return { currentStreak: 0, longestStreak: 0 };

  const sorted = [...new Set(dates)].sort();
  let longest = 1;
  let run = 1;

  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1]);
    const curr = new Date(sorted[i]);
    const diffDays = Math.round((curr - prev) / 86400000);

    if (diffDays === 1) {
      run += 1;
      if (run > longest) longest = run;
    } else {
      run = 1;
    }
  }

  const todayStr = new Date().toISOString().split('T')[0];
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  const dateSet = new Set(sorted);
  let current = 0;
  let cursor = dateSet.has(todayStr)
    ? new Date(todayStr)
    : dateSet.has(yesterdayStr)
      ? yesterday
      : null;

  while (cursor) {
    const key = cursor.toISOString().split('T')[0];
    if (!dateSet.has(key)) break;
    current += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return { currentStreak: current, longestStreak: longest };
}

router.use(requireAuth);

router.get('/', async (req, res) => {
  try {
    const habits = await Habit.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(habits);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load habits.', error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { title, category } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Habit title cannot be empty.' });
    }

    const habit = await Habit.create({
      user: req.user._id,
      title: title.trim(),
      category: category || 'Other',
    });
    res.status(201).json(habit);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create habit.', error: err.message });
  }
});

router.patch('/:id/toggle', async (req, res) => {
  try {
    const dateStr = req.body.date || new Date().toISOString().split('T')[0];
    const habit = await Habit.findOne({ _id: req.params.id, user: req.user._id });

    if (!habit) {
      return res.status(404).json({ message: 'Habit not found.' });
    }

    const alreadyDone = habit.completedDates.includes(dateStr);
    habit.completedDates = alreadyDone
      ? habit.completedDates.filter((d) => d !== dateStr)
      : [...habit.completedDates, dateStr];

    const { currentStreak, longestStreak } = computeStreaks(habit.completedDates);
    habit.currentStreak = currentStreak;
    habit.longestStreak = longestStreak;

    await habit.save();
    res.json(habit);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update habit.', error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Habit.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!deleted) {
      return res.status(404).json({ message: 'Habit not found.' });
    }
    res.json({ message: 'Habit deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete habit.', error: err.message });
  }
});

export default router;