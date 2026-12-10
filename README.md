# UpSkill

A simple e-learning website built with HTML and CSS, using only a little JavaScript.

## Pages (html/)
- `home.html` – landing page with Login / Sign Up (start here)
- `courses.html` – welcome, search, stats and the 5 courses
- `course-details.html` – details of each course (`#c1` … `#c5`)
- `lessons.html` – readings and practice quizzes (`#c1-s0` …)
- `my-learning.html` – enrolled courses with progress

## Folder structure
```
UpSkill/
├── html/            one HTML file per page
├── css/
│   ├── style.css    common theme (colours, buttons)
│   ├── header/      header.css (shared header)
│   └── <page>/      one CSS file per page
├── js/
│   ├── common/      progress.js (saves enrolled courses + progress)
│   ├── header/      header.js (profile popup)
│   └── <page>/      small script for that page
├── assets/          course images 1.png … 5.png
└── README.md
```

## Colour theme
`#FCF8F8` · `#FBEFEF` · `#F9DFDF` · `#F5AFAF`

## How to run
Open `html/home.html` in a browser