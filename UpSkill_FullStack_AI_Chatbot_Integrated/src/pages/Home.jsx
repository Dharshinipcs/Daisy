import { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import usePageTitle from "../hooks/usePageTitle.js";
import useScrollToHash from "../hooks/useScrollToHash.js";
import { registerUser } from "../api/upskill.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useChatbot } from "../components/chatbot/ChatbotContext.jsx";
import "../styles/home/home.css";

const emptySignup = { name: "", email: "", password: "", confirm: "" };
const interests = ["Web Development", "Data Science", "Artificial Intelligence", "Business", "Digital Marketing", "Design"];

// Landing page with Sign Up -> Create Profile -> Login.
// Which view is shown depends on the URL hash (#signup, #profile, #login), as in the original.
export default function Home() {
  usePageTitle("UpSkill | Learn. Grow. Achieve.");
  useScrollToHash();
  const { pathname, hash, state } = useLocation();
  const navigate = useNavigate();
  const { login: signIn } = useAuth();
  const { openChat } = useChatbot();
  const [busy, setBusy] = useState(false); // a request is in flight (prevents double submits)

  const [signup, setSignup] = useState(emptySignup);
  const [interest, setInterest] = useState("");
  const [login, setLogin] = useState({ email: "", password: "" });
  const newUser = useRef(null); // held in memory between "Sign Up" and "Save Profile"

  const cls = (id) => (hash === "#" + id ? "auth target" : "auth");
  const goHash = (h) => navigate({ pathname, hash: h });
  const setS = (k) => (e) => setSignup({ ...signup, [k]: e.target.value });

  const onSignup = (e) => {
    e.preventDefault();
    if (signup.password.trim() !== signup.confirm.trim()) return window.alert("Passwords do not match!");
    newUser.current = {
      name: signup.name.trim(),
      email: signup.email.trim().toLowerCase(),
      password: signup.password.trim(),
    };
    goHash("profile");
  };

  // Sign up has two steps in the UI (details, then interest); the account is created in
  // MongoDB (through the API) when the profile is saved.
  const onProfile = async (e) => {
    e.preventDefault();
    if (!newUser.current) { goHash("signup"); return; }
    setBusy(true);
    try {
      await registerUser({ ...newUser.current, interest: interest.trim() });
    } catch (err) {
      setBusy(false);
      window.alert(err.message);
      if (err.status === 409 || err.status === 400) goHash("signup"); // e.g. email already registered
      return;
    }
    setBusy(false);
    newUser.current = null;
    setInterest("");
    setSignup(emptySignup);
    window.alert("Profile created successfully! Please login.");
    goHash("login");
  };

  const onLogin = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await signIn(login.email.trim().toLowerCase(), login.password.trim());
    } catch (err) {
      setBusy(false);
      window.alert(err.message);
      return;
    }
    setBusy(false);
    setLogin({ email: "", password: "" });
    const from = state && state.from;
    navigate(from ? { pathname: from.pathname, search: from.search, hash: from.hash } : "/courses");
  };

  return (
    <div className="page-home">
      <nav className="navbar">
        <Link to={pathname} className="logo">UpSkill</Link>
        <div className="nav-buttons">
          <button type="button" className="btn btn-outline upskill-ask-ai" onClick={openChat}>✦ Ask AI</button>
          <Link to={{ pathname, hash: "login" }} className="btn btn-outline">Login</Link>
          <Link to={{ pathname, hash: "signup" }} className="btn">Sign Up</Link>
        </div>
      </nav>

      <div className="landing">
        {/* Section 1 */}
        <section className="hero">
          <p className="tagline">LEARN. GROW. ACHIEVE.</p>
          <h1>UpSkill</h1>
          <p>Explore new skills, learn from anywhere and take the next step towards your dream career. Your learning journey starts here!</p>
          <Link to={{ pathname, hash: "signup" }} className="btn">Get Started →</Link>
        </section>

        {/* Section 2 */}
        <section className="why">
          <h2>WHY UpSkill?</h2>
          <p>Everything you need to grow your knowledge and build your future.</p>
          <div className="why-cards">
            <div className="why-card"><div className="icon"></div><p>Learn valuable skills through well-structured courses.</p></div>
            <div className="why-card"><div className="icon"></div><p>Access your learning materials anytime and from anywhere.</p></div>
            <div className="why-card"><div className="icon"></div><p>Monitor your learning journey and celebrate your achievements.</p></div>
            <div className="why-card"><div className="icon"></div><p>Showcase your achievements and strengthen your resume.</p></div>
          </div>
        </section>

        <footer>
          <p>Empowering learners. Building futures.</p>
          <p>© 2026 UpSkill. All rights reserved.</p>
        </footer>
      </div>

      {/* Sign up */}
      <section id="signup" className={cls("signup")}>
        <div className="auth-card">
          <h1>Create Account</h1>
          <p>Start your learning journey with us!</p>
          <form id="signupForm" onSubmit={onSignup}>
            <label htmlFor="signupName">Full Name</label>
            <input type="text" id="signupName" placeholder="Enter your name" required value={signup.name} onChange={setS("name")} />
            <label htmlFor="signupEmail">Email Address</label>
            <input type="email" id="signupEmail" placeholder="Enter your email" required value={signup.email} onChange={setS("email")} />
            <label htmlFor="signupPassword">Password</label>
            <input type="password" id="signupPassword" placeholder="Create a password" minLength={6} required value={signup.password} onChange={setS("password")} />
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input type="password" id="confirmPassword" placeholder="Confirm your password" required value={signup.confirm} onChange={setS("confirm")} />
            <button type="submit" className="btn">Sign Up</button>
          </form>
          <p className="switch">Already have an account? <Link to={{ pathname, hash: "login" }}>Login</Link></p>
          <Link className="back" to={pathname}>← Back to Home</Link>
        </div>
      </section>

      {/* Profile */}
      <section id="profile" className={cls("profile")}>
        <div className="auth-card">
          <h1>Create Your Profile</h1>
          <p>Tell us what you would like to learn.</p>
          <form id="profileForm" onSubmit={onProfile}>
            <label htmlFor="profileInterest">What are you interested in?</label>
            <select id="profileInterest" required value={interest} onChange={(e) => setInterest(e.target.value)}>
              <option value="">Select your interest</option>
              {interests.map((i) => <option key={i}>{i}</option>)}
            </select>
            <button type="submit" className="btn" disabled={busy}>Save Profile</button>
          </form>
          <Link className="back" to={{ pathname, hash: "signup" }}>← Back to Sign Up</Link>
        </div>
      </section>

      {/* Login */}
      <section id="login" className={cls("login")}>
        <div className="auth-card">
          <h1>Welcome Back!</h1>
          <p>Login to continue your learning journey.</p>
          <form id="loginForm" onSubmit={onLogin}>
            <label htmlFor="loginEmail">Email Address</label>
            <input type="email" id="loginEmail" placeholder="Enter your email" required value={login.email} onChange={(e) => setLogin({ ...login, email: e.target.value })} />
            <label htmlFor="loginPassword">Password</label>
            <input type="password" id="loginPassword" placeholder="Enter your password" required value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} />
            <button type="submit" className="btn" disabled={busy}>Login</button>
          </form>
          <p className="switch">Don't have an account? <Link to={{ pathname, hash: "signup" }}>Sign Up</Link></p>
          <Link className="back" to={pathname}>← Back to Home</Link>
        </div>
      </section>
    </div>
  );
}
