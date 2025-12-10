import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { signUp } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [err, setErr] = useState(null);

  async function submit(e) {
    e.preventDefault();
    setErr(null);
    const result = await signUp({ email, password, name, username });
    if (result.error) {
      setErr(result.error.message || "Registration failed");
      return;
    }
    // After signup, user may need to confirm email. For now we redirect to login.
    nav("/login");
  }

  return (
    <div style={{ padding: 12 }}>
      <h2>Register</h2>
      <form onSubmit={submit}>
        <div><input placeholder="Name" value={name} onChange={e => setName(e.target.value)} /></div>
        <div><input placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} /></div>
        <div><input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} /></div>
        <div><input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} /></div>
        <div><button type="submit">Register</button></div>
      </form>
      {err && <div style={{ color: "red" }}>{err}</div>}
    </div>
  );
}
