import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { signIn, signUp } from "../lib/api";

export default function SignInPage({ onAuthSuccess }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState("signin");
  const navigate = useNavigate();
  const location = useLocation();

  async function onSubmit(e) {
    e.preventDefault();
    try {
      if (mode === "signin") {
        await signIn(email, password);
      } else {
        const name = fullName.trim();
        if (!name) {
          alert("Please enter your full name.");
          return;
        }
        await signUp(email, password, name);
        alert("Account created. Check your email if confirmation is enabled.");
      }

      if (onAuthSuccess) {
        await onAuthSuccess();
      }
      navigate(location.state?.from || "/");
    } catch (error) {
      alert(error?.message || "Authentication failed. Please try again.");
    }
  }

  return (
    <section>
      <div className="page-head">
        <h2>{mode === "signin" ? "Sign In" : "Create Account"}</h2>
        <p>Sign in is required to add posts, comments, and votes.</p>
      </div>

      <div className="panel">
        <form onSubmit={onSubmit} className="form-grid small">
          {mode === "signup" ? (
            <input
              type="text"
              required
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          ) : null}
          <input type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input type="password" required placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <div><button className="btn btn-primary">{mode === "signin" ? "Sign In" : "Sign Up"}</button></div>
        </form>

        <button className="btn" style={{ marginTop: "0.7rem" }} onClick={() => setMode(mode === "signin" ? "signup" : "signin")}>
          {mode === "signin" ? "Need account? Sign up" : "Have account? Sign in"}
        </button>
      </div>
    </section>
  );
}
