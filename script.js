
// SHOW DIFFERENT PAGES

function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.getElementById(pageId).classList.add("active");

    window.scrollTo(0, 0);
}


// TEMPORARY SIGNUP DATA

let newUser = null;


// SIGNUP FUNCTION

document.getElementById("signupForm").addEventListener("submit",
    function(event) {

    event.preventDefault();

    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim().toLowerCase();
    const password = document.getElementById("signupPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (password !== confirmPassword) {
        alert("Passwords do not match!");
        return;
    }

    const existingUser = JSON.parse(localStorage.getItem("user"));

    if (existingUser && existingUser.email === email) {
        alert("This email is already registered. Please login.");
        return;
    }

    newUser = {
        name: name,
        email: email,
        password: password
    };

    // Move to profile creation

    document.getElementById("profileName").value = name;

    showPage("profile");
});


// CREATE PROFILE FUNCTION

document.getElementById("profileForm").addEventListener("submit",
    function(event) {

    event.preventDefault();

    if (!newUser) {
        alert("Please sign up first!");
        showPage("signup");
        return;
    }

    const phone = document.getElementById("profilePhone").value;
    const interest = document.getElementById("profileInterest").value;
    const goal = document.getElementById("profileGoal").value;

    // Save user details

    const user = {
        name: newUser.name,
        email: newUser.email,
        password: newUser.password,
        phone: phone,
        interest: interest,
        goal: goal
    };

    localStorage.setItem("user", JSON.stringify(user));

    newUser = null;

    alert("Profile created successfully! Please login.");

    document.getElementById("profileForm").reset();
    document.getElementById("signupForm").reset();

    showPage("login");
});


// LOGIN FUNCTION

document.getElementById("loginForm").addEventListener("submit",
    function(event) {

    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    const savedUser = JSON.parse(localStorage.getItem("user"));

    if (!savedUser) {
        alert("No account found. Please sign up first!");
        showPage("signup");
        return;
    }

    if (savedUser.email === email &&
        savedUser.password === password) {

        // Save current login session

        sessionStorage.setItem("loggedIn", "true");

        // Display dashboard details

        document.getElementById("welcomeName").textContent =
            savedUser.name;

        document.getElementById("dashName").textContent =
            savedUser.name;

        document.getElementById("dashEmail").textContent =
            savedUser.email;

        document.getElementById("dashInterest").textContent =
            savedUser.interest;

        document.getElementById("dashGoal").textContent =
            savedUser.goal;

        document.getElementById("loginForm").reset();

        showPage("dashboard");

    } else {
        alert("Invalid email or password!");
    }

});


// LOGOUT FUNCTION

function logout() {

    sessionStorage.removeItem("loggedIn");

    alert("You have logged out successfully!");

    showPage("home");
}
