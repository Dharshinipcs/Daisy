# UpSkill — React + Node.js + Express + MongoDB

The UpSkill e-learning website. The React (Vite) frontend talks to an Express REST API, which uses
Mongoose to read and write your local MongoDB database (`upskill`, the one you browse in MongoDB Compass).

```
React (browser)  →  Express REST API (server/)  →  Mongoose  →  MongoDB (127.0.0.1:27017/upskill)
```

The browser never connects to MongoDB and never sees the connection string or the JWT secret.

## 1. One-time setup

1. Install **Node.js 18.18+** (LTS) and make sure **MongoDB is running** (the same server Compass connects to).
2. In this folder run:
   ```
   npm install
   ```
3. Copy `.env.example` to **`.env`** (same folder as `package.json`) and set your existing MongoDB/JWT values:
   ```
   MONGODB_URI=mongodb://127.0.0.1:27017/upskill
   JWT_SECRET=<long random string>
   JWT_EXPIRES_IN=7d
   PORT=5001
   NODE_ENV=development
   CLIENT_ORIGIN=http://localhost:5173
   ```
   `.env` is git-ignored. `.env.example` shows the same keys with placeholder values. For any real deployment
   generate a new secret: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.
4. (Optional) Configure the UpSkill AI Assistant by adding your own Google Gemini Developer API key to `.env`:
   ```
   GEMINI_API_KEY=your_key_from_google_ai_studio
   GEMINI_MODEL=gemini-3.5-flash-lite
   ```
   The selected text model `gemini-3.5-flash-lite` is listed in Google's current Gemini model documentation and its Standard input/output prices are marked **Free of charge** on the Free Tier. The app makes direct text-only `generateContent` requests: no search grounding, paid model fallback, billing activation, or client-side key exposure. Free-tier eligibility and quotas are controlled by Google and may vary by project; this project does not enable billing. If the key is missing, the rest of the application starts normally and the chatbot displays a configuration message. See [Gemini models](https://ai.google.dev/gemini-api/docs/models) and [Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing).
5. If this is a brand-new, empty database only, initialize the sample course data with:
   ```
   npm run seed
   npm run db:verify

   Do not run the seed command against an existing populated database if you need to preserve every existing record unchanged.
   ```

## 2. Run it

```
npm run dev:all        # API (http://localhost:5001) + website (http://localhost:5173) together
```
or in two terminals: `npm run server` and `npm run dev`. Open <http://localhost:5173>.

| Command | What it does |
|---|---|
| `npm run dev` | React dev server (proxies `/api` to the Express server) |
| `npm run server` / `server:dev` | Express API (`server:dev` restarts on file changes) |
| `npm run dev:all` | both of the above |
| `npm run seed` | Upsert courses, modules and lessons into MongoDB |
| `npm run seed:dry` | Read + validate the source data and print a report; **no database needed** |
| `npm run db:verify` | Check counts, relationships and content fidelity directly in MongoDB |
| `npm test` | Unit tests + API integration tests (`test:unit`, `test:api`) |
| `npm run build` | Production build of the React app (`dist/`) |

Production: `npm run build`, then `NODE_ENV=production npm run server` serves the API **and** the built site on `PORT`.

### If MongoDB is not running
The server (and the seed script) print the exact problem and exit instead of pretending to work, e.g.
`Could not connect to MongoDB at mongodb://127.0.0.1:27017/upskill. Reason: connect ECONNREFUSED 127.0.0.1:27017`.
Start MongoDB — Windows: *Services → MongoDB Server → Start* (or `net start MongoDB` as Administrator);
macOS: `brew services start mongodb-community`; Linux: `sudo systemctl start mongod` — and confirm Compass connects to the same URI.

## 3. UpSkill AI Assistant

- A shared floating panel is available from the homepage and shared authenticated header. It stays mounted across React route changes for the current browser session.
- `POST /api/ai/chat` is read-only and rate-limited (12 requests/minute/IP). Public course questions are available without login; personal progress is included only when optional JWT authentication verifies the current user. A browser-supplied user ID is never accepted.
- The backend retrieves relevant Course, Module, and Lesson records for each question and only the authenticated user's Enrollment records. It limits the context, omits quiz blocks, and never selects `quizKeys`. The model is explicitly instructed to treat retrieved data as untrusted and not to perform writes.
- Gemini calls are server-side only. Set `GEMINI_API_KEY` and optionally `GEMINI_MODEL`; default model is `gemini-3.5-flash-lite`. Missing/invalid keys, quota errors, model outages and network failures return friendly errors.

## 4. Database design

All six collections are the ones you created in Compass; nothing is ever dropped.

| Collection | Key fields | Indexes |
|---|---|---|
| `users` | `name`, `email`, `passwordHash` (bcrypt, never returned), `interest`, timestamps | `email` **unique** |
| `courses` | `courseId` ("1".."5", original ids), `title`, `tag`, `summary`, `image` (path in `public/assets`), `alt`, `rating`, `ratings`, `learners`, `enrolled`, `path{text,outcomes[]}`, `includes[]`, `moduleCount`, `lessonTotal`, `order` | `courseId` unique |
| `modules` | `moduleId` ("c1-m1"), `course` (ref), `courseId`, `order`, `title`, `countLabel`, `open`, `syllabus[]` (the original summary lessons), `lessonIds[]` | `moduleId` unique; `{courseId, order}` unique |
| `lessons` | `lessonId` ("c1-s0", original ids), `course` (ref), `module` (ref), `order`, `title`, `sub`, `meta`, `lead`, `blocks[]` (p, code, points, video, article, resource, quiz), **`quizKeys[]`** (`select:false`) | `lessonId` unique; `{courseId, order}` unique |
| `enrollments` | `user` (ref), `course` (ref), `courseId`, `enrolledAt`, `completedLessonIds[]`, `totalLessons`, `lastLessonId`, `progressPercent`, `status` (`in_progress`/`completed`), `lastAccessedAt` | `{user, course}` **unique** (no duplicate enrollments) |
| `quizAttempts` | `user`, `course`, `lesson` (refs), `answers[{quizIndex, selectedOption, correct}]`, `score`, `totalQuestions`, `attemptedAt` | `{user, lesson, attemptedAt}` |

**Quiz security.** In `lessons.blocks` a quiz is stored as `{t:"quiz", quizIndex, question, options:[{text}]}` — no answer.
The correct option and the explanation live only in `quizKeys`, a field excluded from every query by default. They are
read only by `POST /api/quizzes/:lessonId/submit`, which grades on the server and returns the result after submission.

**Source-data discrepancies** (nothing discarded; `npm run seed:dry` prints them):
- Courses 1 and 3: the lesson titles in the `courses.js` syllabus summaries differ from the titles in the `lessons.js` outline.
- Courses 2, 4 and 5: the summaries list 3 lessons per module but the real outline has 4 steps per module (an extra introductory step), and some titles differ ("Practice: Create a Profile Page" vs "Create a Profile Page").
- Lesson counts: 9 / 12 / 9 / 12 / 12 = **54**. Lesson records come from the detailed `lessons.js` data; the original summaries are preserved unchanged on each module (`syllabus`, `countLabel`) and still drive the Course Details page, so the page looks exactly as before.

## 5. API

Base URL `/api`. Errors are always `{ "error": { "message": "...", "details": [...]? } }`. Protected routes need `Authorization: Bearer <token>`; the user is taken from the verified token only.

| Method & path | Auth | Purpose |
|---|---|---|
| `GET /health` | – | API + database status |
| `POST /auth/register` | – | `{name,email,password,interest?}` → `201 {user}`; `409` if the email exists; `400` if invalid |
| `POST /auth/login` | – | `{email,password}` → `{token,user}`; `401 "Invalid email or password!"` |
| `GET /auth/me` | ✔ | Current user |
| `GET /courses` | – | Course cards |
| `GET /courses/:courseId` | – | Course details (`404` if unknown) |
| `GET /courses/:courseId/modules` | – | Modules with syllabus summary + real lesson outline |
| `GET /courses/:courseId/lessons` | – | Full lesson content, **no answers** |
| `GET /lessons/:lessonId` | – | One lesson (+ `previousLessonId`, `nextLessonId`) |
| `GET /enrollments` | ✔ | My enrollments with progress |
| `POST /enrollments` | ✔ | `{courseId, lessonId?}` – idempotent: `201` created, `200` already enrolled |
| `GET /enrollments/:courseId` | ✔ | My enrollment (`404` if not enrolled) |
| `PATCH /enrollments/:courseId/progress` | ✔ | `{lessonId, completed?=true}` – marks a lesson complete (once) or just records the last lesson opened; `400` if the lesson is not in that course |
| `DELETE /enrollments` | ✔ | "Reset my learning data": deletes **my own** enrollments only |
| `POST /ai/chat` | Optional | Database-aware, read-only AI assistant; message + bounded history → `{answer}` |
| `POST /quizzes/:lessonId/submit` | ✔ | `{answers:[{quizIndex, selectedOption}]}` → `{score, totalQuestions, results:[{correct, correctOption, explain}]}` |

## 6. Frontend changes (UI untouched)

- `src/api/` – API client (`client.js`) and endpoint helpers (`upskill.js`).
- `src/context/AuthContext.jsx` – login/logout and the current user (replaces `getUser()`).
- `src/context/ProgressContext.jsx` + `src/hooks/useProgress.js` – progress loaded from MongoDB (replaces the localStorage store). `src/utils/progress.js` keeps the pure helpers.
- `src/utils/user.js` – now only the JWT token helpers (and removes the old `user` key that held a plain-text password).
- `src/components/ProtectedRoute.jsx` – My-data pages redirect to the login screen when not signed in.
- Pages now load their data from the API with loading and error states; the markup and CSS classes are unchanged. Quiz options are graded by the server.
- `src/data/*.js` is no longer imported by the app (it is the source for `npm run seed`).

## 7. Project structure

```
UpSkill (React)/
├── .env  .env.example  .gitignore
├── public/assets/                 course images (paths stored in MongoDB)
├── server/
│   ├── index.js  app.js           start-up (DB connect, listen) and Express app
│   ├── config/                    env.js (dotenv + validation), db.js (connection + clear errors)
│   ├── models/                    User, Course, Module, Lesson, Enrollment, QuizAttempt
│   ├── controllers/               auth, course, lesson, enrollment, quiz
│   ├── routes/index.js            all endpoints
│   ├── middleware/                auth.js (JWT), errorHandler.js
│   ├── utils/                     validate, httpError, serialize, quiz grading
│   ├── scripts/                   seed.js, seedData.js, seedRunner.js, verify.js
│   └── tests/                     unit.test.js, api.integration.test.js
├── src/                           React app (see section 5)
└── vite.config.js                 dev proxy: /api → http://127.0.0.1:5001
```

## 8. Known limitations

- No rate limiting on login and no email verification / password reset.
- The JWT is kept in `localStorage` (simple, but readable by any script on the page); an httpOnly cookie would be stronger.
- `src/data/lessons.js` contains the answer keys. It is not part of the production bundle, but Vite's dev server can serve it on localhost; move it under `server/` if you want it fully private.
- Re-running the seed refreshes seeded documents from `src/data`; it does not delete lessons that were removed from the source files.
