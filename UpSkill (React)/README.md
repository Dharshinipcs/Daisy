# UpSkill (React)

The UpSkill e-learning website, migrated from plain HTML + CSS + JavaScript to
**React + Vite + JavaScript (JSX)** with **React Router**.
Pages, content, styling and images are carried over from the original site.

## Pages

| URL | Original file | What it is |
|---|---|---|
| `/` (also `/home`) | `home.html` | Landing page, Sign Up, Create Profile, Login (`#signup`, `#profile`, `#login`) |
| `/courses` | `courses.html` | Welcome message, search, stats, the 5 courses |
| `/course-details#c1` … `#c5` | `course-details.html` | Details + saved progress of each course |
| `/lessons#c1-s0` … | `lessons.html` | Readings, videos, practice and quizzes |
| `/my-learning` | `my-learning.html` | Enrolled courses with progress |

## How to run it (VS Code, Windows / macOS / Linux)

### 1. Install Node.js (one time)
1. Go to <https://nodejs.org> and download the **LTS** version (Node 18 or newer).
2. Run the installer with the default options, then **restart VS Code**.
3. Check it worked: open a terminal and run `node -v` and `npm -v`. Both should print a version number.

### 2. Open and run the project
1. Unzip `UpSkill-React.zip`.
2. In VS Code choose **File > Open Folder...** and select the `UpSkill-React` folder.
3. Open the terminal: **Terminal > New Terminal**.
4. Install the dependencies (one time, needs internet):
   ```
   npm install
   ```
5. Start the site:
   ```
   npm run dev
   ```
6. Open the address it prints (normally <http://localhost:5173>). Press `Ctrl + C` in the terminal to stop it.

Other commands:

```
npm run build     # creates the production site in the dist/ folder
npm run preview   # serves the built dist/ folder locally
```

> The site must be served over http (`npm run dev` / `npm run preview`). Opening `index.html`
> by double-click will not work, because React Router needs a web server.
> When you host the built `dist/` folder, configure the host to serve `index.html` for every
> route (an "SPA fallback") so refreshing `/lessons` etc. works.

## Project structure

```
UpSkill-React/
├── public/assets/            course images (1.webp, 2.png, 3.webp, 4.webp, 5.jpg)
├── src/
│   ├── main.jsx              entry point, loads the global CSS
│   ├── App.jsx               routes
│   ├── pages/                Home, Courses, CourseDetails, Lessons, MyLearning
│   ├── components/           Header (+ profile popup), LessonBlock, ScrollToTop
│   ├── hooks/                useProgress, usePageTitle, useScrollToHash, useScrollTop
│   ├── utils/                progress.js (progress store), user.js
│   ├── data/                 courses.js, lessons.js (all course / lesson content)
│   └── styles/               the original CSS files
├── index.html
├── package.json
└── vite.config.js
```

## How the original code was migrated

* **CSS** – the original files are reused with the same values. `style.css` (theme) and
  `header/header.css` are global. Every page stylesheet is limited to its own page by a
  wrapper class (`.page-courses`, `.page-lessons`, …) using `:where()`, which adds no
  specificity, so rules behave exactly as before but cannot clash between pages
  (e.g. `.cards`, `.pct` and `.course` were defined differently in several pages).
  The only other change: selectors that used `:target` (hash-driven views) now use a `.target`
  class (and `.modal.open`) that React sets from the URL hash / state.
  The inline `<style>` of `lessons.html` was moved into `lessons.css`.
* **Content** – course cards, course details and all 5 courses' lessons/quizzes live in
  `src/data/*.js` (extracted from the original HTML by script) and are rendered by the pages.
* **JavaScript** – `progress.js` → `utils/progress.js` + `useProgress` hook;
  `header.js` → `Header.jsx`; `courses.js` (welcome, stats, search) → `Courses.jsx`;
  `course-details.js` → `CourseDetails.jsx`; `lessons.js` → `Lessons.jsx`;
  `my-learning.js` → `MyLearning.jsx`; sign up / profile / login script → `Home.jsx`.
* **Hash views** – `#signup`, `#login`, `#profile` (home), `#c1…#c5` (course details) and
  `#c1-s0…` (lessons) still select what is shown, and the page scrolls to the target as before.

## Saved data (localStorage) – same keys and format as the original

* `user` – `{ name, email, password, interest }` (created in Sign Up → Create Profile)
* `upskill_progress` – `{ "1": { done: ["c1-s0", ...], total: 10 }, ... }`

Existing saved data from the old site keeps working if both run on the same origin.
"Reset my learning data" (profile popup) clears only `upskill_progress`.

## Notes

* The profile popup is now opened/closed by React state instead of the `#profile` URL hash.
  It looks the same; it just no longer changes which lesson / course is shown behind it.
* The original lessons page counts the final "You finished this course" step in a course's
  total (e.g. 10 for a 9-lesson course) but never marks it complete, so progress tops out
  below 100%. This behaviour was kept as it was. To change it, edit `Progress.enroll(...)`
  in `src/pages/Lessons.jsx` (remove the `+ 1`).
