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
