// Course catalogue. Content is taken unchanged from courses.html, my-learning.html
// and course-details.html of the original UpSkill website.
// `id` is the course key used everywhere (progress storage, URLs: #c1, #c1-s0 ...).

// Cards shown on the Courses and My Learning pages
export const courses = [
  {
    id: "1",
    image: "/assets/1.webp",
    alt: "Complete Python Bootcamp",
    tag: "Programming",
    title: "Complete Python Bootcamp",
    rating: "4.6",
    learners: "1.1M",
    modules: 3
  },
  {
    id: "2",
    image: "/assets/2.png",
    alt: "The Web Developer Bootcamp",
    tag: "Web Development",
    title: "The Web Developer Bootcamp",
    rating: "4.6",
    learners: "597K",
    modules: 3
  },
  {
    id: "3",
    image: "/assets/3.webp",
    alt: "Machine Learning: Hands-On Python & R In Data Science",
    tag: "Data Science",
    title: "Machine Learning: Hands-On Python & R In Data Science",
    rating: "4.5",
    learners: "693K",
    modules: 3
  },
  {
    id: "4",
    image: "/assets/4.webp",
    alt: "Angular - The Complete Guide",
    tag: "Web Development",
    title: "Angular - The Complete Guide",
    rating: "4.6",
    learners: "423K",
    modules: 3
  },
  {
    id: "5",
    image: "/assets/5.jpg",
    alt: "Java Programming for Software Developers",
    tag: "Programming",
    title: "Java Programming for Software Developers",
    rating: "4.6",
    learners: "503K",
    modules: 3
  }
];

// Full details shown on the Course Details page
export const courseDetails = [
  {
    id: "1",
    tag: "Programming",
    title: "Complete Python Bootcamp",
    summary: "Learn Python like a Professional! Start from the basics and go all the way to creating your own applications and games!",
    rating: "4.6",
    ratings: "(3,18,066 ratings)",
    enrolled: "11,00,093",
    path: {
      text: "Build a strong Python foundation, understand core programming concepts, and apply them through small practical programs.",
      outcomes: [
        "Write and run Python programs",
        "Work with variables and data types",
        "Use conditions, loops and collections",
        "Create reusable functions and classes",
        "Build small Python projects"
      ]
    },
    modules: [
      {
        title: "Module 1: Python Basics and Setup ",
        count: "3 lessons",
        open: true,
        lessons: [
          {
            title: "Introduction to Python",
            type: "Video",
            description: "Get familiar with Python and see how a simple program runs."
          },
          {
            title: "Python Syntax and Variables",
            type: "Reading",
            description: "Learn print statements, comments, variables and basic data types."
          },
          {
            title: "Practice: First Python Program",
            type: "Practice",
            description: "Write a program that stores your name and prints a greeting."
          }
        ]
      },
      {
        title: "Module 2: Conditions, Loops and Data Structures ",
        count: "3 lessons",
        open: false,
        lessons: [
          {
            title: "Conditional Statements",
            type: "Reading",
            description: "Use if, elif and else to make decisions in a program."
          },
          {
            title: "Loops in Python",
            type: "Video",
            description: "Explore for loops and while loops with simple examples."
          },
          {
            title: "Lists, Tuples and Dictionaries",
            type: "Reading",
            description: "Understand how Python stores and organizes collections of data."
          }
        ]
      },
      {
        title: "Module 3: Functions, OOP and Mini Projects ",
        count: "3 lessons",
        open: false,
        lessons: [
          {
            title: "Functions and Reusable Code",
            type: "Reading",
            description: "Create functions, pass arguments and return results."
          },
          {
            title: "Object-Oriented Programming",
            type: "Video",
            description: "Understand classes, objects, attributes and methods."
          },
          {
            title: "Practice: Number Guessing Game",
            type: "Practice",
            description: "Combine variables, loops, conditions and user input to build a small game."
          }
        ]
      }
    ],
    lessonTotal: 9
  },
  {
    id: "2",
    tag: "Web Development",
    title: "The Web Developer Bootcamp",
    summary: "The only course you need to learn web development - HTML, CSS, JS, Node, and More!",
    rating: "4.6",
    ratings: "(1,82,997 ratings)",
    enrolled: "5,96,726",
    path: {
      text: "Learn how websites are structured, styled and made interactive using the core frontend technologies.",
      outcomes: [
        "Structure pages using HTML",
        "Style layouts using CSS",
        "Understand responsive design",
        "Add interactions using JavaScript",
        "Build a small multi-section website"
      ]
    },
    modules: [
      {
        title: "Module 1: HTML and Web Page Structure ",
        count: "3 lessons",
        open: true,
        lessons: [
          {
            title: "How the Web Works",
            type: "Reading",
            description: "Understand browsers, websites, URLs and the role of HTML."
          },
          {
            title: "HTML Elements and Structure",
            type: "Video",
            description: "Learn the structure of an HTML document and common tags."
          },
          {
            title: "Practice: Create a Profile Page",
            type: "Practice",
            description: "Create a page using headings, paragraphs, links and images."
          }
        ]
      },
      {
        title: "Module 2: CSS and Responsive Design ",
        count: "3 lessons",
        open: false,
        lessons: [
          {
            title: "CSS Selectors and Properties",
            type: "Reading",
            description: "Style HTML elements using selectors, colours, spacing and fonts."
          },
          {
            title: "Flexbox and Grid",
            type: "Video",
            description: "Understand modern CSS layout techniques."
          },
          {
            title: "Practice: Style a Landing Page",
            type: "Practice",
            description: "Create a simple responsive layout using CSS."
          }
        ]
      },
      {
        title: "Module 3: JavaScript and Website Interactivity ",
        count: "3 lessons",
        open: false,
        lessons: [
          {
            title: "JavaScript Fundamentals",
            type: "Reading",
            description: "Learn variables, operators, functions and basic logic."
          },
          {
            title: "DOM and Event Handling",
            type: "Video",
            description: "Learn how JavaScript interacts with webpage elements."
          },
          {
            title: "Practice: Interactive To-Do List",
            type: "Practice",
            description: "Use JavaScript events to add and remove list items."
          }
        ]
      }
    ],
    lessonTotal: 12
  },
  {
    id: "3",
    tag: "Data Science",
    title: "Machine Learning: Hands-On Python & R In Data Science",
    summary: "Learn to create Machine Learning Algorithms in Python and R from two Data Science experts. Code templates included.",
    rating: "4.5",
    ratings: "(1,32,228 ratings)",
    enrolled: "6,92,812",
    path: {
      text: "Understand the machine learning workflow, explore common algorithms, and learn how to evaluate predictive models.",
      outcomes: [
        "Explain machine learning fundamentals",
        "Prepare data for model training",
        "Understand supervised learning",
        "Compare common ML algorithms",
        "Evaluate model performance"
      ]
    },
    modules: [
      {
        title: "Module 1: Introduction and Data Preparation ",
        count: "3 lessons",
        open: true,
        lessons: [
          {
            title: "What Is Machine Learning?",
            type: "Video",
            description: "A short introduction to how machines learn patterns from data."
          },
          {
            title: "Types of Machine Learning",
            type: "Reading",
            description: "Explore supervised, unsupervised and reinforcement learning."
          },
          {
            title: "Practice: Identify ML Problems",
            type: "Practice",
            description: "Classify simple real-world problems by their learning type."
          }
        ]
      },
      {
        title: "Module 2: Supervised Learning Algorithms ",
        count: "3 lessons",
        open: false,
        lessons: [
          {
            title: "Regression and Classification",
            type: "Reading",
            description: "Understand prediction of numerical values and categories."
          },
          {
            title: "Decision Trees and Random Forests",
            type: "Video",
            description: "Explore tree-based models and how they make predictions."
          },
          {
            title: "Practice: Choose an Algorithm",
            type: "Practice",
            description: "Choose a suitable algorithm for example prediction tasks."
          }
        ]
      },
      {
        title: "Module 3: Model Training and Evaluation ",
        count: "3 lessons",
        open: false,
        lessons: [
          {
            title: "Training and Testing Data",
            type: "Reading",
            description: "Learn why datasets are divided into training and testing sets."
          },
          {
            title: "Model Evaluation Metrics",
            type: "Reading",
            description: "Understand accuracy, precision, recall and mean squared error."
          },
          {
            title: "Practice: Evaluate a Model",
            type: "Practice",
            description: "Compare model results and identify possible overfitting."
          }
        ]
      }
    ],
    lessonTotal: 9
  },
  {
    id: "4",
    tag: "Web Development",
    title: "Angular - The Complete Guide",
    summary: "Master Angular 10 (formerly \"Angular 2\") and build awesome, reactive web apps with the successor of Angular.js",
    rating: "4.6",
    ratings: "(1,29,984 ratings)",
    enrolled: "4,22,557",
    path: {
      text: "Learn Angular's component-based architecture and build structured, interactive web applications.",
      outcomes: [
        "Understand Angular application structure",
        "Create components and templates",
        "Use data binding and directives",
        "Work with services and dependency injection",
        "Understand routing and forms"
      ]
    },
    modules: [
      {
        title: "Module 1: Angular Fundamentals ",
        count: "3 lessons",
        open: true,
        lessons: [
          {
            title: "Introduction to Angular",
            type: "Reading",
            description: "Explore Angular, its architecture and development setup."
          },
          {
            title: "Components and Templates",
            type: "Video",
            description: "Understand components as the building blocks of Angular apps."
          },
          {
            title: "Practice: Create Your First Component",
            type: "Practice",
            description: "Follow the official first-app tutorial to create a component."
          }
        ]
      },
      {
        title: "Module 2: Data Binding and Services ",
        count: "3 lessons",
        open: false,
        lessons: [
          {
            title: "Template Syntax and Data Binding",
            type: "Reading",
            description: "Display component data and respond to user actions."
          },
          {
            title: "Services and Dependency Injection",
            type: "Video",
            description: "Learn how services share reusable application logic."
          },
          {
            title: "Practice: Share Data with a Service",
            type: "Practice",
            description: "Create a simple service to provide data to a component."
          }
        ]
      },
      {
        title: "Module 3: Routing and Forms ",
        count: "3 lessons",
        open: false,
        lessons: [
          {
            title: "Angular Routing",
            type: "Reading",
            description: "Navigate between different views in an Angular application."
          },
          {
            title: "Angular Forms",
            type: "Reading",
            description: "Understand template-driven and reactive form approaches."
          },
          {
            title: "Practice: Build a Multi-Page App",
            type: "Practice",
            description: "Create two views and connect them using Angular routing."
          }
        ]
      }
    ],
    lessonTotal: 12
  },
  {
    id: "5",
    tag: "Programming",
    title: "Java Programming for Software Developers",
    summary: "Learn Java In This Course And Become a Computer Programmer. Obtain valuable Core Java Skills And Java Certification",
    rating: "4.6",
    ratings: "(1,23,798 ratings)",
    enrolled: "5,02,572",
    path: {
      text: "Develop Java programming skills from basic syntax to object-oriented design and practical problem solving.",
      outcomes: [
        "Write Java programs and use data types",
        "Apply conditions and loops",
        "Create classes and objects",
        "Use inheritance and interfaces",
        "Work with collections and exceptions"
      ]
    },
    modules: [
      {
        title: "Module 1: Java Fundamentals ",
        count: "3 lessons",
        open: true,
        lessons: [
          {
            title: "Introduction to Java",
            type: "Reading",
            description: "Understand the Java platform, JVM and program structure."
          },
          {
            title: "Variables and Data Types",
            type: "Video",
            description: "Explore primitive types, variables and operators."
          },
          {
            title: "Practice: Basic Calculator",
            type: "Practice",
            description: "Create a calculator using arithmetic operators."
          }
        ]
      },
      {
        title: "Module 2: Control Flow and OOP ",
        count: "3 lessons",
        open: false,
        lessons: [
          {
            title: "Conditions and Loops",
            type: "Reading",
            description: "Use if statements, switch, for and while loops."
          },
          {
            title: "Classes and Objects",
            type: "Video",
            description: "Understand object-oriented programming in Java."
          },
          {
            title: "Inheritance and Polymorphism",
            type: "Reading",
            description: "Explore inheritance, method overriding and polymorphism."
          }
        ]
      },
      {
        title: "Module 3: Collections and Error Handling ",
        count: "3 lessons",
        open: false,
        lessons: [
          {
            title: "Java Collections Framework",
            type: "Reading",
            description: "Work with lists, sets and maps."
          },
          {
            title: "Exception Handling",
            type: "Video",
            description: "Understand try, catch and finally blocks."
          },
          {
            title: "Practice: Student Record Manager",
            type: "Practice",
            description: "Create a simple program to store and display student records."
          }
        ]
      }
    ],
    lessonTotal: 12
  }
];

// "Course Includes" list on the Course Details page (same for every course)
export const courseIncludes = [
  "♧ Self-paced learning path",
  "✎ Reading materials",
  "▷ Video learning resources",
  "✧ Practice activities",
  "▤ Module-wise syllabus"
];
