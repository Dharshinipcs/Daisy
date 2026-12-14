// Lesson content for every course. Taken unchanged from lessons.html of the original
// UpSkill website. Each course has an outline (modules + links) and its steps.
// Step block types: p, code, points, video, article, resource, quiz.
// A final "finish" step (id: cN-done) is added by the Lessons page, as in the original.

export const lessons = [
  {
    id: "1",
    title: "Complete Python Bootcamp",
    outline: [
      {
        title: "Module 1: Python Basics and Setup",
        items: [
          {
            id: "c1-s0",
            title: "Meet Python and run your first program",
            sub: "Reading · 6 min"
          },
          {
            id: "c1-s1",
            title: "Variables and data types",
            sub: "Reading · 8 min"
          },
          {
            id: "c1-s2",
            title: "Practice quiz: Python basics",
            sub: "Quiz"
          }
        ]
      },
      {
        title: "Module 2: Conditions, Loops and Data Structures",
        items: [
          {
            id: "c1-s3",
            title: "Decisions and loops",
            sub: "Reading · 8 min"
          },
          {
            id: "c1-s4",
            title: "Lists, tuples and dictionaries",
            sub: "Reading · 9 min"
          },
          {
            id: "c1-s5",
            title: "Practice quiz: control flow and collections",
            sub: "Quiz"
          }
        ]
      },
      {
        title: "Module 3: Functions, OOP and Mini Projects",
        items: [
          {
            id: "c1-s6",
            title: "Writing your own functions",
            sub: "Reading · 7 min"
          },
          {
            id: "c1-s7",
            title: "Classes and a mini project",
            sub: "Reading · 10 min"
          },
          {
            id: "c1-s8",
            title: "Practice quiz: functions and classes",
            sub: "Quiz"
          }
        ]
      }
    ],
    steps: [
      {
        id: "c1-s0",
        meta: "Module 1: Python Basics and Setup · Reading · 6 min read",
        title: "Meet Python and run your first program",
        lead: "Python is one of the easiest languages to start with because it reads almost like plain English.",
        blocks: [
          {
            t: "p",
            text: "Python is an interpreted language: you write instructions in a .py file and the Python interpreter runs them line by line. There is no separate compile step, so you see results immediately."
          },
          {
            t: "p",
            text: "To start, install Python from python.org (tick “Add Python to PATH” on Windows). Then open a terminal and type python to get the interactive prompt, or save code in a file and run python hello.py."
          },
          {
            t: "code",
            text: "# hello.py\nprint(\"Hello, LearnSphere!\")\nprint(\"2 + 3 =\", 2 + 3)"
          },
          {
            t: "p",
            text: "Lines starting with # are comments. Python ignores them, so use them to explain what your code does."
          },
          {
            t: "points",
            items: [
              "Python runs code line by line",
              "print() shows output on the screen",
              "# starts a comment"
            ]
          }
        ]
      },
      {
        id: "c1-s1",
        meta: "Module 1: Python Basics and Setup · Reading · 8 min read",
        title: "Variables and data types",
        lead: "Variables are labelled boxes that hold values your program can reuse.",
        blocks: [
          {
            t: "p",
            text: "You create a variable by giving it a name and assigning a value with =. Python works out the type for you."
          },
          {
            t: "code",
            text: "name = \"Asha\"        # str (text)\nage = 20             # int (whole number)\nheight = 1.62        # float (decimal)\nis_student = True    # bool (True/False)\n\nprint(type(age))     # <class 'int'>\nprint(f\"{name} is {age} years old\")"
          },
          {
            t: "p",
            text: "Variable names can contain letters, digits and underscores but cannot start with a digit. Use clear names like total_marks instead of x."
          },
          {
            t: "p",
            text: "The f-string (f\"...\") lets you put variables straight inside text using curly braces. input() reads text typed by the user, which you can convert with int() or float()."
          },
          {
            t: "points",
            items: [
              "str, int, float and bool are the core types",
              "type() tells you a value's type",
              "f-strings mix text and variables"
            ]
          }
        ]
      },
      {
        id: "c1-s2",
        meta: "Module 1: Python Basics and Setup · Quiz",
        title: "Practice quiz: Python basics",
        lead: "Choose an answer for each question — you will see right away if it is correct.",
        blocks: [
          {
            t: "quiz",
            question: "1. What does print(\"5\" + \"5\") show?",
            options: [
              {
                text: "10",
                ok: false
              },
              {
                text: "55",
                ok: true
              },
              {
                text: "Error",
                ok: false
              },
              {
                text: "5 5",
                ok: false
              }
            ],
            explain: "Answer: 55. Both values are strings, so + joins them into \"55\"."
          },
          {
            t: "quiz",
            question: "2. Which is a valid variable name?",
            options: [
              {
                text: "2nd_score",
                ok: false
              },
              {
                text: "total-marks",
                ok: false
              },
              {
                text: "total_marks",
                ok: true
              },
              {
                text: "class",
                ok: false
              }
            ],
            explain: "Answer: total_marks. Names cannot start with a digit, contain hyphens, or be keywords like class."
          },
          {
            t: "quiz",
            question: "3. What is type(3.0)?",
            options: [
              {
                text: "int",
                ok: false
              },
              {
                text: "float",
                ok: true
              },
              {
                text: "str",
                ok: false
              },
              {
                text: "bool",
                ok: false
              }
            ],
            explain: "Answer: float. A number with a decimal point is a float."
          }
        ]
      },
      {
        id: "c1-s3",
        meta: "Module 2: Conditions, Loops and Data Structures · Reading · 8 min read",
        title: "Decisions and loops",
        lead: "Programs become useful when they can choose what to do and repeat work.",
        blocks: [
          {
            t: "p",
            text: "An if statement runs a block only when its condition is True. Python uses indentation (4 spaces) to mark which lines belong to the block."
          },
          {
            t: "code",
            text: "marks = 72\nif marks >= 90:\n    print(\"Grade A\")\nelif marks >= 60:\n    print(\"Grade B\")\nelse:\n    print(\"Keep practising\")"
          },
          {
            t: "p",
            text: "A for loop repeats once for every item in a sequence. range(n) gives the numbers 0 to n-1. A while loop keeps going as long as its condition stays True."
          },
          {
            t: "code",
            text: "for i in range(3):\n    print(\"Round\", i)      # 0, 1, 2\n\ncount = 3\nwhile count > 0:\n    print(count)\n    count -= 1"
          },
          {
            t: "p",
            text: "Use break to leave a loop early and continue to skip to the next round."
          },
          {
            t: "points",
            items: [
              "Indentation defines code blocks",
              "elif checks another condition",
              "range(3) gives 0, 1, 2"
            ]
          }
        ]
      },
      {
        id: "c1-s4",
        meta: "Module 2: Conditions, Loops and Data Structures · Reading · 9 min read",
        title: "Lists, tuples and dictionaries",
        lead: "Collections let one variable hold many values.",
        blocks: [
          {
            t: "p",
            text: "A list is an ordered, changeable collection written with square brackets. Indexes start at 0, and negative indexes count from the end."
          },
          {
            t: "code",
            text: "fruits = [\"apple\", \"mango\", \"banana\"]\nfruits.append(\"guava\")\nprint(fruits[0])    # apple\nprint(fruits[-1])   # guava\nprint(len(fruits))  # 4"
          },
          {
            t: "p",
            text: "A tuple looks like a list but uses round brackets and cannot be changed after it is created. It is good for fixed data such as coordinates (10, 20)."
          },
          {
            t: "p",
            text: "A dictionary stores key–value pairs, so you look values up by name instead of position."
          },
          {
            t: "code",
            text: "student = {\"name\": \"Ravi\", \"marks\": 88}\nprint(student[\"name\"])        # Ravi\nstudent[\"city\"] = \"Madurai\"\nfor key, value in student.items():\n    print(key, value)"
          },
          {
            t: "points",
            items: [
              "Lists are ordered and changeable",
              "Tuples cannot be changed",
              "Dictionaries map keys to values"
            ]
          }
        ]
      },
      {
        id: "c1-s5",
        meta: "Module 2: Conditions, Loops and Data Structures · Quiz",
        title: "Practice quiz: control flow and collections",
        lead: "Choose an answer for each question — you will see right away if it is correct.",
        blocks: [
          {
            t: "quiz",
            question: "1. What numbers does range(3) produce?",
            options: [
              {
                text: "1, 2, 3",
                ok: false
              },
              {
                text: "0, 1, 2",
                ok: true
              },
              {
                text: "0, 1, 2, 3",
                ok: false
              },
              {
                text: "3",
                ok: false
              }
            ],
            explain: "Answer: 0, 1, 2. range(n) starts at 0 and stops before n."
          },
          {
            t: "quiz",
            question: "2. Given d = {\"a\": 1, \"b\": 2}, what is d[\"b\"]?",
            options: [
              {
                text: "\"b\"",
                ok: false
              },
              {
                text: "1",
                ok: false
              },
              {
                text: "2",
                ok: true
              },
              {
                text: "Error",
                ok: false
              }
            ],
            explain: "Answer: 2. A dictionary returns the value stored under the key."
          },
          {
            t: "quiz",
            question: "3. Which collection cannot be changed after creation?",
            options: [
              {
                text: "list",
                ok: false
              },
              {
                text: "dictionary",
                ok: false
              },
              {
                text: "tuple",
                ok: true
              },
              {
                text: "set",
                ok: false
              }
            ],
            explain: "Answer: tuple. Tuples are immutable."
          }
        ]
      },
      {
        id: "c1-s6",
        meta: "Module 3: Functions, OOP and Mini Projects · Reading · 7 min read",
        title: "Writing your own functions",
        lead: "Functions package a task under a name so you can reuse it anywhere.",
        blocks: [
          {
            t: "p",
            text: "Define a function with def, give it parameters in brackets, and send a result back with return. A function without return gives back None."
          },
          {
            t: "code",
            text: "def area(width, height=1):\n    return width * height\n\nprint(area(4, 5))   # 20\nprint(area(4))      # 4  (height uses its default)"
          },
          {
            t: "p",
            text: "Default values make parameters optional. Keep each function focused on one job; small functions are easier to test and fix."
          },
          {
            t: "p",
            text: "Variables created inside a function are local: they disappear when the function finishes and do not clash with names outside it."
          },
          {
            t: "points",
            items: [
              "def defines a function",
              "return sends a value back",
              "Parameters can have default values"
            ]
          }
        ]
      },
      {
        id: "c1-s7",
        meta: "Module 3: Functions, OOP and Mini Projects · Reading · 10 min read",
        title: "Classes and a mini project",
        lead: "Classes bundle data and behaviour together; then you'll combine everything into a small game.",
        blocks: [
          {
            t: "p",
            text: "A class is a blueprint. __init__ runs when you create an object and stores its data on self. Methods are functions that belong to the class."
          },
          {
            t: "code",
            text: "class Student:\n    def __init__(self, name):\n        self.name = name\n        self.points = 0\n\n    def add_points(self, n):\n        self.points += n\n\ns = Student(\"Meena\")\ns.add_points(10)\nprint(s.name, s.points)   # Meena 10"
          },
          {
            t: "p",
            text: "Mini project: a number guessing game uses variables, a loop, conditions and input together."
          },
          {
            t: "code",
            text: "import random\n\nsecret = random.randint(1, 20)\ntries = 0\nwhile True:\n    guess = int(input(\"Guess (1-20): \"))\n    tries += 1\n    if guess < secret:\n        print(\"Too low\")\n    elif guess > secret:\n        print(\"Too high\")\n    else:\n        print(f\"Correct in {tries} tries!\")\n        break"
          },
          {
            t: "p",
            text: "Try extending it: limit the player to 5 tries, or wrap the game in a function so it can be played again."
          },
          {
            t: "points",
            items: [
              "__init__ sets up a new object",
              "self refers to the current object",
              "Small projects combine every concept"
            ]
          }
        ]
      },
      {
        id: "c1-s8",
        meta: "Module 3: Functions, OOP and Mini Projects · Quiz",
        title: "Practice quiz: functions and classes",
        lead: "Choose an answer for each question — you will see right away if it is correct.",
        blocks: [
          {
            t: "quiz",
            question: "1. What does a function return if it has no return statement?",
            options: [
              {
                text: "0",
                ok: false
              },
              {
                text: "An empty string",
                ok: false
              },
              {
                text: "None",
                ok: true
              },
              {
                text: "An error",
                ok: false
              }
            ],
            explain: "Answer: None. Python returns None by default."
          },
          {
            t: "quiz",
            question: "2. Which method runs automatically when an object is created?",
            options: [
              {
                text: "__start__",
                ok: false
              },
              {
                text: "__init__",
                ok: true
              },
              {
                text: "create()",
                ok: false
              },
              {
                text: "main()",
                ok: false
              }
            ],
            explain: "Answer: __init__. __init__ is the constructor method."
          },
          {
            t: "quiz",
            question: "3. In the guessing game, what stops the while True loop?",
            options: [
              {
                text: "return",
                ok: false
              },
              {
                text: "break",
                ok: true
              },
              {
                text: "exit loop",
                ok: false
              },
              {
                text: "stop",
                ok: false
              }
            ],
            explain: "Answer: break. break leaves the loop when the guess is correct."
          }
        ]
      }
    ]
  },
  {
    id: "2",
    title: "The Web Developer Bootcamp",
    outline: [
      {
        title: "Module 1: HTML and Web Page Structure",
        items: [
          {
            id: "c2-s0",
            title: "HTML Page Structure",
            sub: "Reading"
          },
          {
            id: "c2-s1",
            title: "How the Web Works",
            sub: "Reading"
          },
          {
            id: "c2-s2",
            title: "HTML Elements and Structure",
            sub: "Video"
          },
          {
            id: "c2-s3",
            title: "Create a Profile Page",
            sub: "Practice"
          }
        ]
      },
      {
        title: "Module 2: CSS and Responsive Design",
        items: [
          {
            id: "c2-s4",
            title: "CSS and Responsive Design",
            sub: "Reading"
          },
          {
            id: "c2-s5",
            title: "CSS Selectors and Properties",
            sub: "Reading"
          },
          {
            id: "c2-s6",
            title: "Flexbox and Grid",
            sub: "Video"
          },
          {
            id: "c2-s7",
            title: "Style a Landing Page",
            sub: "Practice"
          }
        ]
      },
      {
        title: "Module 3: JavaScript and Website Interactivity",
        items: [
          {
            id: "c2-s8",
            title: "JavaScript Fundamentals",
            sub: "Reading"
          },
          {
            id: "c2-s9",
            title: "DOM and Event Handling",
            sub: "Video"
          },
          {
            id: "c2-s10",
            title: "Interactive To-Do List",
            sub: "Practice"
          },
          {
            id: "c2-s11",
            title: "Practice quiz",
            sub: "Quiz"
          }
        ]
      }
    ],
    steps: [
      {
        id: "c2-s0",
        meta: "Module 1: HTML and Web Page Structure · Reading",
        title: "HTML Page Structure",
        lead: "Understand how web pages are structured using HTML.",
        blocks: [
          {
            t: "p",
            text: "HTML stands for HyperText Markup Language. It provides the structure and content of a webpage through elements and tags."
          },
          {
            t: "p",
            text: "Common elements include headings, paragraphs, links, images, lists and forms. Semantic elements such as header, main, section and footer give meaning to page structure."
          },
          {
            t: "points",
            items: [
              "HTML elements and attributes",
              "Headings and paragraphs",
              "Links, images and forms"
            ]
          },
          {
            t: "video",
            id: "ok-plXXHlWw"
          }
        ]
      },
      {
        id: "c2-s1",
        meta: "Module 1: HTML and Web Page Structure · Reading",
        title: "How the Web Works",
        lead: "Understand browsers, websites, URLs and the role of HTML.",
        blocks: [
          {
            t: "resource",
            href: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Your_first_website",
            text: "Open the reading ↗"
          }
        ]
      },
      {
        id: "c2-s2",
        meta: "Module 1: HTML and Web Page Structure · Video",
        title: "HTML Elements and Structure",
        lead: "Learn the structure of an HTML document and common tags.",
        blocks: [
          {
            t: "video",
            id: "ok-plXXHlWw"
          }
        ]
      },
      {
        id: "c2-s3",
        meta: "Module 1: HTML and Web Page Structure · Practice",
        title: "Create a Profile Page",
        lead: "Create a page using headings, paragraphs, links and images.",
        blocks: [
          {
            t: "resource",
            href: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content",
            text: "Open the exercise ↗"
          }
        ]
      },
      {
        id: "c2-s4",
        meta: "Module 2: CSS and Responsive Design · Reading",
        title: "CSS and Responsive Design",
        lead: "Learn how to style webpages and adapt them to different screens.",
        blocks: [
          {
            t: "p",
            text: "CSS stands for Cascading Style Sheets. It controls colors, fonts, spacing, borders and layouts."
          },
          {
            t: "p",
            text: "Flexbox and CSS Grid help arrange page elements. Media queries allow a layout to change based on screen size."
          },
          {
            t: "points",
            items: [
              "CSS selectors and properties",
              "Flexbox and Grid",
              "Responsive media queries"
            ]
          },
          {
            t: "video",
            id: "OEV8gMkCHXQ"
          }
        ]
      },
      {
        id: "c2-s5",
        meta: "Module 2: CSS and Responsive Design · Reading",
        title: "CSS Selectors and Properties",
        lead: "Style HTML elements using selectors, colours, spacing and fonts.",
        blocks: [
          {
            t: "resource",
            href: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics",
            text: "Open the reading ↗"
          }
        ]
      },
      {
        id: "c2-s6",
        meta: "Module 2: CSS and Responsive Design · Video",
        title: "Flexbox and Grid",
        lead: "Understand modern CSS layout techniques.",
        blocks: [
          {
            t: "video",
            id: "K74l26pE4YA"
          }
        ]
      },
      {
        id: "c2-s7",
        meta: "Module 2: CSS and Responsive Design · Practice",
        title: "Style a Landing Page",
        lead: "Create a simple responsive layout using CSS.",
        blocks: [
          {
            t: "resource",
            href: "https://developer.mozilla.org/en-US/docs/Learn_web_development",
            text: "Open the exercise ↗"
          }
        ]
      },
      {
        id: "c2-s8",
        meta: "Module 3: JavaScript and Website Interactivity · Reading",
        title: "JavaScript Fundamentals",
        lead: "Learn variables, operators, functions and basic logic.",
        blocks: [
          {
            t: "resource",
            href: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting",
            text: "Open the reading ↗"
          }
        ]
      },
      {
        id: "c2-s9",
        meta: "Module 3: JavaScript and Website Interactivity · Video",
        title: "DOM and Event Handling",
        lead: "Learn how JavaScript interacts with webpage elements.",
        blocks: [
          {
            t: "video",
            id: "DHjqpvDnNGE"
          }
        ]
      },
      {
        id: "c2-s10",
        meta: "Module 3: JavaScript and Website Interactivity · Practice",
        title: "Interactive To-Do List",
        lead: "Use JavaScript events to add and remove list items.",
        blocks: [
          {
            t: "resource",
            href: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting",
            text: "Open the exercise ↗"
          }
        ]
      },
      {
        id: "c2-s11",
        meta: "Module 3: JavaScript and Website Interactivity · Quiz",
        title: "Practice quiz",
        lead: "Choose an answer for each question — you will see right away if it is correct.",
        blocks: [
          {
            t: "quiz",
            question: "1. What is the purpose of HTML?",
            options: [
              {
                text: "Database storage",
                ok: false
              },
              {
                text: "Webpage structure",
                ok: true
              },
              {
                text: "Server hosting",
                ok: false
              },
              {
                text: "Image editing",
                ok: false
              }
            ],
            explain: "Answer: Webpage structure"
          },
          {
            t: "quiz",
            question: "2. Which CSS property changes text color?",
            options: [
              {
                text: "background",
                ok: false
              },
              {
                text: "font-size",
                ok: false
              },
              {
                text: "color",
                ok: true
              },
              {
                text: "display",
                ok: false
              }
            ],
            explain: "Answer: color"
          },
          {
            t: "quiz",
            question: "3. Which CSS feature helps create responsive layouts?",
            options: [
              {
                text: "Media queries",
                ok: true
              },
              {
                text: "SQL queries",
                ok: false
              },
              {
                text: "HTML comments",
                ok: false
              },
              {
                text: "Variables only",
                ok: false
              }
            ],
            explain: "Answer: Media queries"
          }
        ]
      }
    ]
  },
  {
    id: "3",
    title: "Machine Learning: Hands-On Python & R In Data Science",
    outline: [
      {
        title: "Module 1: Introduction and Data Preparation",
        items: [
          {
            id: "c3-s0",
            title: "What machine learning really is",
            sub: "Reading · 7 min"
          },
          {
            id: "c3-s1",
            title: "Preparing data for a model",
            sub: "Reading · 9 min"
          },
          {
            id: "c3-s2",
            title: "Practice quiz: ML foundations",
            sub: "Quiz"
          }
        ]
      },
      {
        title: "Module 2: Supervised Learning Algorithms",
        items: [
          {
            id: "c3-s3",
            title: "Regression and classification",
            sub: "Reading · 8 min"
          },
          {
            id: "c3-s4",
            title: "Decision trees and random forests",
            sub: "Reading · 8 min"
          },
          {
            id: "c3-s5",
            title: "Practice quiz: supervised algorithms",
            sub: "Quiz"
          }
        ]
      },
      {
        title: "Module 3: Model Training and Evaluation",
        items: [
          {
            id: "c3-s6",
            title: "Training, testing and overfitting",
            sub: "Reading · 7 min"
          },
          {
            id: "c3-s7",
            title: "Measuring model performance",
            sub: "Reading · 9 min"
          },
          {
            id: "c3-s8",
            title: "Practice quiz: training and evaluation",
            sub: "Quiz"
          }
        ]
      }
    ],
    steps: [
      {
        id: "c3-s0",
        meta: "Module 1: Introduction and Data Preparation · Reading · 7 min read",
        title: "What machine learning really is",
        lead: "Machine learning lets a computer find patterns in examples instead of following hand-written rules.",
        blocks: [
          {
            t: "p",
            text: "In traditional programming you write the rules. In machine learning you give the computer data and the answers, and an algorithm learns the rules (a model) that connect them."
          },
          {
            t: "p",
            text: "Each example is described by features (inputs such as house size or number of rooms) and, in many problems, a label (the output, such as the price)."
          },
          {
            t: "p",
            text: "There are three main types. Supervised learning learns from labelled examples, for instance spam vs not-spam. Unsupervised learning finds structure in unlabelled data, such as grouping customers into segments. Reinforcement learning learns by trial and reward, as in game-playing agents."
          },
          {
            t: "p",
            text: "A typical project follows the same loop: collect data, prepare it, choose a model, train it, evaluate it, then improve and deploy."
          },
          {
            t: "points",
            items: [
              "Features are inputs, labels are outputs",
              "Supervised = labelled data",
              "Unsupervised = find groups or patterns"
            ]
          }
        ]
      },
      {
        id: "c3-s1",
        meta: "Module 1: Introduction and Data Preparation · Reading · 9 min read",
        title: "Preparing data for a model",
        lead: "Most of the work in a real project is getting data into a clean, numeric shape.",
        blocks: [
          {
            t: "p",
            text: "Models cannot handle blanks, text categories or wildly different scales well, so preparation usually covers three jobs: fill or drop missing values, encode categories as numbers, and scale numeric features."
          },
          {
            t: "code",
            text: "import pandas as pd\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.preprocessing import StandardScaler\n\ndf = pd.read_csv(\"houses.csv\")\ndf[\"rooms\"] = df[\"rooms\"].fillna(df[\"rooms\"].median())\ndf = pd.get_dummies(df, columns=[\"city\"])   # encode text\n\nX = df.drop(columns=\"price\")\ny = df[\"price\"]\nX_train, X_test, y_train, y_test = train_test_split(\n    X, y, test_size=0.2, random_state=42)\n\nscaler = StandardScaler().fit(X_train)\nX_train = scaler.transform(X_train)\nX_test = scaler.transform(X_test)"
          },
          {
            t: "p",
            text: "Notice that the scaler is fitted on the training data only and then applied to the test data. Fitting on all the data would leak information from the test set into training."
          },
          {
            t: "points",
            items: [
              "Handle missing values first",
              "Encode categories as numbers",
              "Fit scalers on training data only"
            ]
          }
        ]
      },
      {
        id: "c3-s2",
        meta: "Module 1: Introduction and Data Preparation · Quiz",
        title: "Practice quiz: ML foundations",
        lead: "Choose an answer for each question — you will see right away if it is correct.",
        blocks: [
          {
            t: "quiz",
            question: "1. Grouping customers with no labels is an example of…",
            options: [
              {
                text: "Supervised learning",
                ok: false
              },
              {
                text: "Unsupervised learning",
                ok: true
              },
              {
                text: "Reinforcement learning",
                ok: false
              },
              {
                text: "Regression",
                ok: false
              }
            ],
            explain: "Answer: Unsupervised learning. No labels means the algorithm finds groups on its own."
          },
          {
            t: "quiz",
            question: "2. In a house-price model, the price is the…",
            options: [
              {
                text: "Feature",
                ok: false
              },
              {
                text: "Label",
                ok: true
              },
              {
                text: "Scaler",
                ok: false
              },
              {
                text: "Split",
                ok: false
              }
            ],
            explain: "Answer: Label. The value we want to predict is the label."
          },
          {
            t: "quiz",
            question: "3. Why fit the scaler only on the training set?",
            options: [
              {
                text: "It is faster",
                ok: false
              },
              {
                text: "To avoid leaking test information",
                ok: true
              },
              {
                text: "Test data has no numbers",
                ok: false
              },
              {
                text: "Scalers need labels",
                ok: false
              }
            ],
            explain: "Answer: To avoid leaking test information. Using test data during preparation makes evaluation look better than it really is."
          }
        ]
      },
      {
        id: "c3-s3",
        meta: "Module 2: Supervised Learning Algorithms · Reading · 8 min read",
        title: "Regression and classification",
        lead: "Supervised problems come in two flavours depending on what you predict.",
        blocks: [
          {
            t: "p",
            text: "Regression predicts a number, like a price or temperature. Classification predicts a category, like pass/fail or which flower species."
          },
          {
            t: "p",
            text: "Linear regression fits a straight line (or plane) through the data: prediction = w1·x1 + w2·x2 + … + b. Logistic regression, despite its name, is a classifier that outputs a probability between 0 and 1."
          },
          {
            t: "code",
            text: "from sklearn.linear_model import LinearRegression, LogisticRegression\n\nreg = LinearRegression().fit(X_train, y_train)\nprint(reg.predict(X_test[:3]))       # numbers\n\nclf = LogisticRegression().fit(X_train, passed_train)\nprint(clf.predict_proba(X_test[:3])) # probabilities"
          },
          {
            t: "p",
            text: "In scikit-learn every model shares the same pattern: create it, call fit() on training data, then predict() on new data."
          },
          {
            t: "points",
            items: [
              "Regression predicts numbers",
              "Classification predicts categories",
              "fit() trains, predict() uses the model"
            ]
          }
        ]
      },
      {
        id: "c3-s4",
        meta: "Module 2: Supervised Learning Algorithms · Reading · 8 min read",
        title: "Decision trees and random forests",
        lead: "Tree models make predictions by asking a series of yes/no questions.",
        blocks: [
          {
            t: "p",
            text: "A decision tree splits the data on the feature that best separates the outcomes, for example “Is income > 50k?”, then keeps splitting each branch until it reaches a prediction at a leaf."
          },
          {
            t: "p",
            text: "Trees are easy to explain but a single deep tree tends to memorise the training data. Limiting max_depth helps."
          },
          {
            t: "p",
            text: "A random forest trains many trees on random samples of rows and features and combines their votes. The average of many slightly different trees is usually far more accurate and stable than one tree."
          },
          {
            t: "code",
            text: "from sklearn.ensemble import RandomForestClassifier\n\nforest = RandomForestClassifier(n_estimators=200, max_depth=6, random_state=42)\nforest.fit(X_train, y_train)\nprint(forest.score(X_test, y_test))\nprint(forest.feature_importances_)"
          },
          {
            t: "points",
            items: [
              "Trees split data with yes/no questions",
              "Deep single trees overfit",
              "Forests combine many trees for stability"
            ]
          }
        ]
      },
      {
        id: "c3-s5",
        meta: "Module 2: Supervised Learning Algorithms · Quiz",
        title: "Practice quiz: supervised algorithms",
        lead: "Choose an answer for each question — you will see right away if it is correct.",
        blocks: [
          {
            t: "quiz",
            question: "1. Predicting tomorrow's temperature is a…",
            options: [
              {
                text: "Classification task",
                ok: false
              },
              {
                text: "Regression task",
                ok: true
              },
              {
                text: "Clustering task",
                ok: false
              },
              {
                text: "Reinforcement task",
                ok: false
              }
            ],
            explain: "Answer: Regression task. Temperature is a continuous number."
          },
          {
            t: "quiz",
            question: "2. Logistic regression is mainly used for…",
            options: [
              {
                text: "Classification",
                ok: true
              },
              {
                text: "Regression",
                ok: false
              },
              {
                text: "Scaling",
                ok: false
              },
              {
                text: "Clustering",
                ok: false
              }
            ],
            explain: "Answer: Classification. It outputs class probabilities."
          },
          {
            t: "quiz",
            question: "3. Why is a random forest often better than one tree?",
            options: [
              {
                text: "It uses fewer features",
                ok: false
              },
              {
                text: "It averages many trees, reducing overfitting",
                ok: true
              },
              {
                text: "It needs no training",
                ok: false
              },
              {
                text: "It only works on text",
                ok: false
              }
            ],
            explain: "Answer: It averages many trees, reducing overfitting. Combining many varied trees lowers variance."
          }
        ]
      },
      {
        id: "c3-s6",
        meta: "Module 3: Model Training and Evaluation · Reading · 7 min read",
        title: "Training, testing and overfitting",
        lead: "A model is only useful if it works on data it has never seen.",
        blocks: [
          {
            t: "p",
            text: "We keep a test set aside and never train on it, so it acts like future, unseen data. A common split is 80% training and 20% testing."
          },
          {
            t: "p",
            text: "Overfitting happens when a model learns noise in the training data: training accuracy is very high but test accuracy is much lower. Underfitting is the opposite: the model is too simple and does badly on both."
          },
          {
            t: "p",
            text: "Cross-validation gives a more reliable estimate by splitting the training data into k folds, training k times and averaging the scores."
          },
          {
            t: "code",
            text: "from sklearn.model_selection import cross_val_score\n\nscores = cross_val_score(forest, X_train, y_train, cv=5)\nprint(scores.mean(), scores.std())"
          },
          {
            t: "points",
            items: [
              "Never train on the test set",
              "Big train/test gap = overfitting",
              "Cross-validation averages several splits"
            ]
          }
        ]
      },
      {
        id: "c3-s7",
        meta: "Module 3: Model Training and Evaluation · Reading · 9 min read",
        title: "Measuring model performance",
        lead: "Choosing the right metric matters as much as choosing the model.",
        blocks: [
          {
            t: "p",
            text: "For classification, accuracy is the share of correct predictions, but it misleads on imbalanced data: if 95% of emails are not spam, a model that always says “not spam” is 95% accurate and useless."
          },
          {
            t: "p",
            text: "Precision answers: of the items predicted positive, how many really were? Recall answers: of the real positives, how many did we find? F1 is the balance of the two."
          },
          {
            t: "p",
            text: "Example: a model flags 40 emails as spam; 30 truly are (precision = 30/40 = 0.75). There were 50 spam emails in total, so recall = 30/50 = 0.60."
          },
          {
            t: "p",
            text: "For regression, use mean absolute error (average size of the mistake) or mean squared error, which punishes large mistakes more. R² shows how much of the variation the model explains."
          },
          {
            t: "code",
            text: "from sklearn.metrics import classification_report, mean_absolute_error\n\nprint(classification_report(y_test, forest.predict(X_test)))\nprint(mean_absolute_error(prices_test, reg.predict(X_test)))"
          },
          {
            t: "points",
            items: [
              "Accuracy can mislead on imbalanced data",
              "Precision = correct among predicted positives",
              "Recall = found among actual positives"
            ]
          }
        ]
      },
      {
        id: "c3-s8",
        meta: "Module 3: Model Training and Evaluation · Quiz",
        title: "Practice quiz: training and evaluation",
        lead: "Choose an answer for each question — you will see right away if it is correct.",
        blocks: [
          {
            t: "quiz",
            question: "1. Training accuracy 99%, test accuracy 70%. This suggests…",
            options: [
              {
                text: "Underfitting",
                ok: false
              },
              {
                text: "Overfitting",
                ok: true
              },
              {
                text: "A perfect model",
                ok: false
              },
              {
                text: "Data leakage fixed",
                ok: false
              }
            ],
            explain: "Answer: Overfitting. A large gap between train and test scores is the classic sign of overfitting."
          },
          {
            t: "quiz",
            question: "2. A model predicts 20 positives, 15 are correct. Precision is…",
            options: [
              {
                text: "0.15",
                ok: false
              },
              {
                text: "0.75",
                ok: true
              },
              {
                text: "0.20",
                ok: false
              },
              {
                text: "1.33",
                ok: false
              }
            ],
            explain: "Answer: 0.75. 15 correct / 20 predicted = 0.75."
          },
          {
            t: "quiz",
            question: "3. Which metric punishes large errors most in regression?",
            options: [
              {
                text: "Accuracy",
                ok: false
              },
              {
                text: "Recall",
                ok: false
              },
              {
                text: "Mean squared error",
                ok: true
              },
              {
                text: "Precision",
                ok: false
              }
            ],
            explain: "Answer: Mean squared error. Squaring the errors makes big mistakes count much more."
          }
        ]
      }
    ]
  },
  {
    id: "4",
    title: "Angular - The Complete Guide",
    outline: [
      {
        title: "Module 1: Angular Fundamentals",
        items: [
          {
            id: "c4-s0",
            title: "Getting Started with Angular",
            sub: "Reading"
          },
          {
            id: "c4-s1",
            title: "Introduction to Angular",
            sub: "Reading"
          },
          {
            id: "c4-s2",
            title: "Components and Templates",
            sub: "Video"
          },
          {
            id: "c4-s3",
            title: "Create Your First Component",
            sub: "Practice"
          }
        ]
      },
      {
        title: "Module 2: Data Binding and Services",
        items: [
          {
            id: "c4-s4",
            title: "Data Binding and Directives",
            sub: "Reading"
          },
          {
            id: "c4-s5",
            title: "Template Syntax and Data Binding",
            sub: "Reading"
          },
          {
            id: "c4-s6",
            title: "Services and Dependency Injection",
            sub: "Video"
          },
          {
            id: "c4-s7",
            title: "Share Data with a Service",
            sub: "Practice"
          }
        ]
      },
      {
        title: "Module 3: Routing and Forms",
        items: [
          {
            id: "c4-s8",
            title: "Angular Routing",
            sub: "Reading"
          },
          {
            id: "c4-s9",
            title: "Angular Forms",
            sub: "Reading"
          },
          {
            id: "c4-s10",
            title: "Build a Multi-Page App",
            sub: "Practice"
          },
          {
            id: "c4-s11",
            title: "Practice quiz",
            sub: "Quiz"
          }
        ]
      }
    ],
    steps: [
      {
        id: "c4-s0",
        meta: "Module 1: Angular Fundamentals · Reading",
        title: "Getting Started with Angular",
        lead: "Explore the fundamentals of the Angular framework.",
        blocks: [
          {
            t: "p",
            text: "Angular is a TypeScript-based framework for building web applications. It provides tools for creating structured and reusable interfaces."
          },
          {
            t: "p",
            text: "Angular applications commonly use components. A component combines a TypeScript class, an HTML template and styling."
          },
          {
            t: "points",
            items: [
              "Angular framework",
              "Components",
              "TypeScript basics"
            ]
          },
          {
            t: "video",
            id: "Ata9cSC2WpM"
          }
        ]
      },
      {
        id: "c4-s1",
        meta: "Module 1: Angular Fundamentals · Reading",
        title: "Introduction to Angular",
        lead: "Explore Angular, its architecture and development setup.",
        blocks: [
          {
            t: "resource",
            href: "https://angular.dev/overview",
            text: "Open the reading ↗"
          }
        ]
      },
      {
        id: "c4-s2",
        meta: "Module 1: Angular Fundamentals · Video",
        title: "Components and Templates",
        lead: "Understand components as the building blocks of Angular apps.",
        blocks: [
          {
            t: "video",
            id: "Ata9cSC2WpM"
          }
        ]
      },
      {
        id: "c4-s3",
        meta: "Module 1: Angular Fundamentals · Practice",
        title: "Create Your First Component",
        lead: "Follow the official first-app tutorial to create a component.",
        blocks: [
          {
            t: "resource",
            href: "https://angular.dev/tutorials/first-app",
            text: "Open the exercise ↗"
          }
        ]
      },
      {
        id: "c4-s4",
        meta: "Module 2: Data Binding and Services · Reading",
        title: "Data Binding and Directives",
        lead: "Learn how Angular connects application data with the interface.",
        blocks: [
          {
            t: "p",
            text: "Data binding connects component data to the HTML template. Interpolation displays values, while event binding responds to user actions."
          },
          {
            t: "p",
            text: "Directives change how elements behave or appear. Structural directives can conditionally display or repeat content."
          },
          {
            t: "points",
            items: [
              "Interpolation",
              "Property and event binding",
              "Angular directives"
            ]
          },
          {
            t: "video",
            id: "Ata9cSC2WpM"
          }
        ]
      },
      {
        id: "c4-s5",
        meta: "Module 2: Data Binding and Services · Reading",
        title: "Template Syntax and Data Binding",
        lead: "Display component data and respond to user actions.",
        blocks: [
          {
            t: "resource",
            href: "https://angular.dev/guide/templates",
            text: "Open the reading ↗"
          }
        ]
      },
      {
        id: "c4-s6",
        meta: "Module 2: Data Binding and Services · Video",
        title: "Services and Dependency Injection",
        lead: "Learn how services share reusable application logic.",
        blocks: [
          {
            t: "video",
            id: "Ata9cSC2WpM"
          }
        ]
      },
      {
        id: "c4-s7",
        meta: "Module 2: Data Binding and Services · Practice",
        title: "Share Data with a Service",
        lead: "Create a simple service to provide data to a component.",
        blocks: [
          {
            t: "resource",
            href: "https://angular.dev/guide/di",
            text: "Open the exercise ↗"
          }
        ]
      },
      {
        id: "c4-s8",
        meta: "Module 3: Routing and Forms · Reading",
        title: "Angular Routing",
        lead: "Navigate between different views in an Angular application.",
        blocks: [
          {
            t: "resource",
            href: "https://angular.dev/guide/routing",
            text: "Open the reading ↗"
          }
        ]
      },
      {
        id: "c4-s9",
        meta: "Module 3: Routing and Forms · Reading",
        title: "Angular Forms",
        lead: "Understand template-driven and reactive form approaches.",
        blocks: [
          {
            t: "resource",
            href: "https://angular.dev/guide/forms",
            text: "Open the reading ↗"
          }
        ]
      },
      {
        id: "c4-s10",
        meta: "Module 3: Routing and Forms · Practice",
        title: "Build a Multi-Page App",
        lead: "Create two views and connect them using Angular routing.",
        blocks: [
          {
            t: "resource",
            href: "https://angular.dev/tutorials/first-app",
            text: "Open the exercise ↗"
          }
        ]
      },
      {
        id: "c4-s11",
        meta: "Module 3: Routing and Forms · Quiz",
        title: "Practice quiz",
        lead: "Choose an answer for each question — you will see right away if it is correct.",
        blocks: [
          {
            t: "quiz",
            question: "1. Angular primarily uses which language?",
            options: [
              {
                text: "Python",
                ok: false
              },
              {
                text: "TypeScript",
                ok: true
              },
              {
                text: "C",
                ok: false
              },
              {
                text: "PHP",
                ok: false
              }
            ],
            explain: "Answer: TypeScript"
          },
          {
            t: "quiz",
            question: "2. What is an Angular component?",
            options: [
              {
                text: "A database",
                ok: false
              },
              {
                text: "A reusable UI building block",
                ok: true
              },
              {
                text: "A browser",
                ok: false
              },
              {
                text: "A server",
                ok: false
              }
            ],
            explain: "Answer: A reusable UI building block"
          },
          {
            t: "quiz",
            question: "3. What does interpolation display?",
            options: [
              {
                text: "Component values in templates",
                ok: true
              },
              {
                text: "Database tables",
                ok: false
              },
              {
                text: "Server logs",
                ok: false
              },
              {
                text: "CSS files",
                ok: false
              }
            ],
            explain: "Answer: Component values in templates"
          }
        ]
      }
    ]
  },
  {
    id: "5",
    title: "Java Programming for Software Developers",
    outline: [
      {
        title: "Module 1: Java Fundamentals",
        items: [
          {
            id: "c5-s0",
            title: "Java Fundamentals",
            sub: "Reading"
          },
          {
            id: "c5-s1",
            title: "Introduction to Java",
            sub: "Reading"
          },
          {
            id: "c5-s2",
            title: "Variables and Data Types",
            sub: "Video"
          },
          {
            id: "c5-s3",
            title: "Basic Calculator",
            sub: "Practice"
          }
        ]
      },
      {
        title: "Module 2: Control Flow and OOP",
        items: [
          {
            id: "c5-s4",
            title: "Object-Oriented Programming",
            sub: "Reading"
          },
          {
            id: "c5-s5",
            title: "Conditions and Loops",
            sub: "Reading"
          },
          {
            id: "c5-s6",
            title: "Classes and Objects",
            sub: "Video"
          },
          {
            id: "c5-s7",
            title: "Inheritance and Polymorphism",
            sub: "Reading"
          }
        ]
      },
      {
        title: "Module 3: Collections and Error Handling",
        items: [
          {
            id: "c5-s8",
            title: "Java Collections Framework",
            sub: "Reading"
          },
          {
            id: "c5-s9",
            title: "Exception Handling",
            sub: "Video"
          },
          {
            id: "c5-s10",
            title: "Student Record Manager",
            sub: "Practice"
          },
          {
            id: "c5-s11",
            title: "Practice quiz",
            sub: "Quiz"
          }
        ]
      }
    ],
    steps: [
      {
        id: "c5-s0",
        meta: "Module 1: Java Fundamentals · Reading",
        title: "Java Fundamentals",
        lead: "Understand the structure of a basic Java program.",
        blocks: [
          {
            t: "p",
            text: "Java is an object-oriented programming language. Java programs are compiled into bytecode that runs on the Java Virtual Machine."
          },
          {
            t: "p",
            text: "A basic Java program contains a class and a main method. Variables have declared data types, and statements end with semicolons."
          },
          {
            t: "points",
            items: [
              "Classes and main method",
              "Variables and data types",
              "Compilation and JVM"
            ]
          },
          {
            t: "video",
            id: "l9AzO1FMgM8"
          }
        ]
      },
      {
        id: "c5-s1",
        meta: "Module 1: Java Fundamentals · Reading",
        title: "Introduction to Java",
        lead: "Understand the Java platform, JVM and program structure.",
        blocks: [
          {
            t: "article",
            src: "https://dev.java/learn/"
          },
          {
            t: "resource",
            href: "https://dev.java/learn/",
            text: "Page not loading? Open in a new tab ↗"
          }
        ]
      },
      {
        id: "c5-s2",
        meta: "Module 1: Java Fundamentals · Video",
        title: "Variables and Data Types",
        lead: "Explore primitive types, variables and operators.",
        blocks: [
          {
            t: "video",
            id: "l9AzO1FMgM8"
          }
        ]
      },
      {
        id: "c5-s3",
        meta: "Module 1: Java Fundamentals · Practice",
        title: "Basic Calculator",
        lead: "Create a calculator using arithmetic operators.",
        blocks: [
          {
            t: "article",
            src: "https://dev.java/learn/"
          },
          {
            t: "resource",
            href: "https://dev.java/learn/",
            text: "Page not loading? Open in a new tab ↗"
          }
        ]
      },
      {
        id: "c5-s4",
        meta: "Module 2: Control Flow and OOP · Reading",
        title: "Object-Oriented Programming",
        lead: "Explore the principles used to organize Java applications.",
        blocks: [
          {
            t: "p",
            text: "A class defines the properties and behaviours of objects. An object is an instance of a class."
          },
          {
            t: "p",
            text: "Encapsulation protects data, inheritance allows classes to reuse behaviour, polymorphism supports different implementations and abstraction hides unnecessary details."
          },
          {
            t: "points",
            items: [
              "Classes and objects",
              "Inheritance",
              "Encapsulation and polymorphism"
            ]
          },
          {
            t: "video",
            id: "l9AzO1FMgM8"
          }
        ]
      },
      {
        id: "c5-s5",
        meta: "Module 2: Control Flow and OOP · Reading",
        title: "Conditions and Loops",
        lead: "Use if statements, switch, for and while loops.",
        blocks: [
          {
            t: "article",
            src: "https://dev.java/learn/language-basics/"
          },
          {
            t: "resource",
            href: "https://dev.java/learn/language-basics/",
            text: "Page not loading? Open in a new tab ↗"
          }
        ]
      },
      {
        id: "c5-s6",
        meta: "Module 2: Control Flow and OOP · Video",
        title: "Classes and Objects",
        lead: "Understand object-oriented programming in Java.",
        blocks: [
          {
            t: "video",
            id: "l9AzO1FMgM8"
          }
        ]
      },
      {
        id: "c5-s7",
        meta: "Module 2: Control Flow and OOP · Reading",
        title: "Inheritance and Polymorphism",
        lead: "Explore inheritance, method overriding and polymorphism.",
        blocks: [
          {
            t: "article",
            src: "https://dev.java/learn/"
          },
          {
            t: "resource",
            href: "https://dev.java/learn/",
            text: "Page not loading? Open in a new tab ↗"
          }
        ]
      },
      {
        id: "c5-s8",
        meta: "Module 3: Collections and Error Handling · Reading",
        title: "Java Collections Framework",
        lead: "Work with lists, sets and maps.",
        blocks: [
          {
            t: "article",
            src: "https://dev.java/learn/api/collections-framework/"
          },
          {
            t: "resource",
            href: "https://dev.java/learn/api/collections-framework/",
            text: "Page not loading? Open in a new tab ↗"
          }
        ]
      },
      {
        id: "c5-s9",
        meta: "Module 3: Collections and Error Handling · Video",
        title: "Exception Handling",
        lead: "Understand try, catch and finally blocks.",
        blocks: [
          {
            t: "video",
            id: "l9AzO1FMgM8"
          }
        ]
      },
      {
        id: "c5-s10",
        meta: "Module 3: Collections and Error Handling · Practice",
        title: "Student Record Manager",
        lead: "Create a simple program to store and display student records.",
        blocks: [
          {
            t: "article",
            src: "https://dev.java/learn/"
          },
          {
            t: "resource",
            href: "https://dev.java/learn/",
            text: "Page not loading? Open in a new tab ↗"
          }
        ]
      },
      {
        id: "c5-s11",
        meta: "Module 3: Collections and Error Handling · Quiz",
        title: "Practice quiz",
        lead: "Choose an answer for each question — you will see right away if it is correct.",
        blocks: [
          {
            t: "quiz",
            question: "1. Which method is the entry point of a Java application?",
            options: [
              {
                text: "start()",
                ok: false
              },
              {
                text: "main()",
                ok: true
              },
              {
                text: "run()",
                ok: false
              },
              {
                text: "open()",
                ok: false
              }
            ],
            explain: "Answer: main()"
          },
          {
            t: "quiz",
            question: "2. What is an object?",
            options: [
              {
                text: "An instance of a class",
                ok: true
              },
              {
                text: "A loop",
                ok: false
              },
              {
                text: "A data type only",
                ok: false
              },
              {
                text: "A compiler",
                ok: false
              }
            ],
            explain: "Answer: An instance of a class"
          },
          {
            t: "quiz",
            question: "3. Which OOP concept protects data?",
            options: [
              {
                text: "Iteration",
                ok: false
              },
              {
                text: "Encapsulation",
                ok: true
              },
              {
                text: "Compilation",
                ok: false
              },
              {
                text: "Sorting",
                ok: false
              }
            ],
            explain: "Answer: Encapsulation"
          }
        ]
      }
    ]
  }
];
