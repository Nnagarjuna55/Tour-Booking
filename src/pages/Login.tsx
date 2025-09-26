import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useLocation, useNavigate, Link } from "react-router-dom";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation() as any;
  const from = loc.state?.from?.pathname || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  async function handle() {
    const user = await login(email, password);
    if (user) {
      setMsg("Logged in");
      if (user.role === "admin") return nav("/admin", { replace: true });
      return nav(from, { replace: true });
    }
    setMsg("Invalid credentials");
  }

  return (
    <div className="max-w-sm mx-auto bg-white rounded-2xl p-6 shadow">
      <h1 className="text-xl font-semibold mb-4">Login</h1>
      <div className="space-y-3">
        <input className="w-full px-3 py-2 rounded-lg border" placeholder="Email"
          value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="w-full px-3 py-2 rounded-lg border" placeholder="Password" type="password"
          value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="button" onClick={handle} className="w-full px-4 py-2 rounded-xl bg-blue-600 text-white">
          Login
        </button>
        {msg && <div className="text-sm text-gray-700">{msg}</div>}
        <div className="text-sm">No account? <Link to="/register" className="text-blue-600">Register</Link></div>
      </div>
    </div>
  );
}
