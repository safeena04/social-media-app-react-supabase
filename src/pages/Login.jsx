import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { signIn } = useAuth();
  const nav = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState(null);

  async function submit(e) {
    e.preventDefault();
    setErr(null);
    const { data, error } = await signIn({ email, password });
    if (error) {
      setErr(error.message || "Login failed");
      return;
    }
    nav("/dashboard");
  }

  return (
    <div style={{ padding: 12 }}>
      <h2>Login</h2>
      <form onSubmit={submit}>
        <div><input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} /></div>
        <div><input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} /></div>
        <div><button type="submit">Login</button></div>
      </form>
      {err && <div style={{ color: "red" }}>{err}</div>}
      <p>Don't have account? <Link to="/register">Register</Link></p>
    </div>
  );
}
