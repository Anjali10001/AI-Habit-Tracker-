import express from 'express';
import Habit from '../models/Habit.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

function buildRuleBasedInsight(habits) {
  if (!habits.length) {
    return {
      source: 'rule-based',
      summary: 'Start by adding one or two small daily habits to see your progress insights.',
      recoveryPlan: [
        'Day 1: Pick one habit you can finish in under 5 minutes.',
        'Day 2: Attach it to something you already do every day.',
        'Day 3: Check it off immediately after finishing to start your streak.',
      ],
    };
  }

  const byStreakDesc = [...habits].sort((a, b) => b.currentStreak - a.currentStreak);
  const best = byStreakDesc[0];
  const needsHelp = byStreakDesc[byStreakDesc.length - 1];
  const allTitles = habits.map((h) => `"${h.title}"`).join(', ');
  const leadingHabits = byStreakDesc.filter((h) => h.currentStreak === best.currentStreak);
  const leadingTitles = leadingHabits.map((h) => `"${h.title}"`).join(', ');

  if (best._id.toString() === needsHelp._id.toString() || best.currentStreak === needsHelp.currentStreak) {
    return {
      source: 'rule-based',
      summary: `Great start! You are tracking ${habits.length} habit(s) (${allTitles}), all currently at a ${best.currentStreak}-day streak.`,
      recoveryPlan: habits.slice(0, 3).map((h, i) => `Day ${i + 1}: Keep your momentum going with "${h.title}" at your usual time.`),
    };
  }

  return {
    source: 'rule-based',
    summary: `You are tracking ${habits.length} habit(s). ${leadingTitles} ${leadingHabits.length > 1 ? 'are tied for the lead' : 'leads'} with a ${best.currentStreak}-day streak, while "${needsHelp.title}" needs a boost.`,
    recoveryPlan: [
      `Day 1: Do a lighter 5-minute version of "${needsHelp.title}".`,
      `Day 2: Set a specific reminder time for "${needsHelp.title}".`,
      `Day 3: Complete your regular goal for "${needsHelp.title}" and review your 90-day grid.`,
    ],
  };
}

router.use(requireAuth);

router.get('/insights', async (req, res) => {
  try {
    const habits = await Habit.find({ user: req.user._id });
    res.json(buildRuleBasedInsight(habits));
  } catch (err) {
    res.status(500).json({ message: 'Failed to generate insights.', error: err.message });
  }
});

export default router;