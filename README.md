# AI Habit Tracker (MERN Stack)

A full-stack habit tracking web application built with **MongoDB, Express.js, React (Vite), and Node.js** for the **Frigga Cloud Labs Software Developer Intern Technical Assessment**. Users can register and log in securely, create and manage daily habits, track streaks with a 90-day activity heatmap, and view rule-based AI coaching insights.

## Features

- **User Authentication:** Secure signup and login using `bcryptjs` password hashing and JWT (`jsonwebtoken`) authentication middleware.
- **Habit CRUD Operations:** Create, view, toggle daily completions, and delete personal habits stored in MongoDB Atlas.
- **Streak Tracking & 90-Day Heatmap:** Automatic streak calculation displayed on each habit card alongside a visual 90-day activity heatmap using local date keys.
- **AI Coach Insights (Rule-Based):** Authenticated `GET /api/ai/insights` endpoint that analyzes the signed-in user's habits and streaks—accurately handling tied streaks—and generates daily coaching tips.
- **Responsive UI:** Built with React, Vite, Tailwind CSS, Axios, and Lucide React icons.

## Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS, Axios, Lucide React
- **Backend:** Node.js, Express.js, Mongoose, dotenv, CORS, bcryptjs, jsonwebtoken
- **Database:** MongoDB Atlas
- **AI Integration:** `@google/genai` (installed) and rule-based insights engine (`buildRuleBasedInsight`)
- **Developer Tooling:** VS Code, Git & GitHub, **Code0 (CodeZero)** VS Code extension

## Project Structure

```text
ai-habit-tracker-mern/
├── client/                 # React (Vite) frontend
│   ├── src/
│   │   ├── components/
│   │   │   └── Heatmap90.jsx
│   │   ├── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── screenshots/            # Application and Code0 (CodeZero) screenshots
├── server/                 # Node.js / Express backend
│   ├── config/
│   │   └── db.js           # MongoDB Atlas connection
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── Habit.js
│   │   └── User.js
│   ├── routes/
│   │   ├── aiRoutes.js     # GET /api/ai/insights & buildRuleBasedInsight
│   │   ├── authRoutes.js
│   │   └── habitRoutes.js
│   ├── .env                # Environment variables (ignored by Git)
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

## Code0 (CodeZero) Development Activities

As required by the Frigga Cloud Labs assessment, the **Code0 (CodeZero)** VS Code extension was actively used during development:

1. **Repository & Endpoint Analysis (`GET /api/ai/insights`)**
   - Used Code0 to inspect Git status/diffs and trace how the React client calls `GET /api/ai/insights` against the Express router mount in `server/server.js`.
2. **Planning & Restoring the AI Insights Router (`server/routes/aiRoutes.js`)**
   - Used Code0 in **Planning Mode** to generate an approval-gated plan (`ai-insight-router.md`) to restore the authenticated `GET /api/ai/insights` endpoint and default-export the Express router so the server mounts it cleanly.
3. **Rule-Based Insight Tie-Breaking Review (`buildRuleBasedInsight`)**
   - Reviewed and verified streak tie-handling logic in `buildRuleBasedInsight` so multiple habits tied at the same top streak (e.g., *Practice Java DSA* and *Drink 2L Water* at a 2-day streak) are all highlighted accurately.
4. **Timezone & Security Reviews**
   - Reviewed `computeStreaks()` for date/timezone edge cases and ran a read-only security review on the authentication flow (`requireAuth`, JWT verification, and error handling).
5. **Syntax & Safety Verification**
   - Approved and executed `node --check server/routes/aiRoutes.js` via Code0 to confirm zero syntax errors before committing (`07a4f4f`).

## Local Setup Instructions

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB Atlas cluster (or local MongoDB)
- Git

### 1. Clone the Repository
```bash
git clone [https://github.com/Anjali10001/AI-Habit-Tracker-.git](https://github.com/Anjali10001/AI-Habit-Tracker-.git)
cd AI-Habit-Tracker-
```

### 2. Configure Backend (`server`)
```bash
cd server
npm install
```
Create a `.env` file inside `server/`:
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret_key
GEMINI_API_KEY=your_gemini_api_key_optional
```
Start the backend server:
```bash
npm run dev
```

### 3. Configure Frontend (`client`)
Open a second terminal:
```bash
cd client
npm install
npm run dev
```
Open the local URL printed by Vite (typically `http://localhost:5173`).

## API Endpoints

| Method | Endpoint | Auth Required | Description |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/auth/register` | No | Register a new user |
| `POST` | `/api/auth/login` | No | Authenticate user and return JWT |
| `GET` | `/api/habits` | Yes | Fetch logged-in user's habits |
| `POST` | `/api/habits` | Yes | Create a new habit |
| `PATCH` | `/api/habits/:id/toggle` | Yes | Toggle completion for today |
| `DELETE` | `/api/habits/:id` | Yes | Delete a habit |
| `GET` | `/api/ai/insights` | Yes | Get rule-based AI coaching insights |

## Testing, Debugging & Known Limitations

- **End-to-End Workflows:** Verified JWT login/register, habit creation (`Practice Java DSA`, `Drink 2L Water`), completion toggling, MongoDB Atlas streak updates, 90-day heatmap, and AI Coach Insights.
- **Router Export Bug (`server/routes/aiRoutes.js`):** Restored HTTP handlers and default export for `GET /api/ai/insights`; verified syntax with `node --check server/routes/aiRoutes.js`.
- **Tied-Streak Bug (`buildRuleBasedInsight`):** Fixed logic so tied top streaks are reported together accurately instead of only showing the first habit.
- **Timezone & Missed-Day Streak Fix (`3b4eddb`):** Updated `server/routes/habitRoutes.js` and `client/src/components/Heatmap90.jsx` to use local `YYYY-MM-DD` date keys (fixing the midnight rollover issue) and reset `currentStreak` to `0` when neither today nor yesterday is completed.
- **Key Commits:** `1a02881` (`Fix buildRuleBasedInsight ties in aiRoutes`), `07a4f4f` (`Restore AI insights router export`), `22d3117` (`Complete README and add all app and Code0 screenshots`), and `3b4eddb` (`Fix local midnight date key and reset missed-day streak to 0`).
- **Known Limitations:** Insights currently use a deterministic rule-based engine (`buildRuleBasedInsight`) rather than live LLM calls (`@google/genai` is installed for future extension). Testing was done manually via UI and terminal checks; automated unit/integration tests are not yet added.

## Screenshots

### Login Page
![Login Page](./screenshots/Login.png)

### Dashboard, 90-Day Heatmap & Habit Streaks
![Dashboard](./screenshots/Dashboard.png)
![Dashboard View 2](./screenshots/Dashboard1.png)

### Code0 (CodeZero) Development Activities
![Code0 — Tied Streak Fix & Node Check](./screenshots/1.png)
![Code0 — buildRuleBasedInsight Verification](./screenshots/2.png)
![Code0 — Timezone & Edge Case Findings](./screenshots/3.png)
![Code0 — computeStreaks() Review](./screenshots/4.png)
![Code0 — Auth & Security Review](./screenshots/5.png)
![Code0 — REST API Table & Router Check](./screenshots/6.png)
![Code0 — Endpoint Analysis Prompt](./screenshots/7.png)
![Code0 — Restored AI Insights Router & Verification](./screenshots/8.png)

## Author

**Anjali Kumari**  
Built for the **Frigga Cloud Labs — Software Developer Intern** Technical Assessment