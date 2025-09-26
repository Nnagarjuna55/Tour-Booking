import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const { register: signup, login } = useAuth();
  const nav = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  async function handle() {
    const ok = await signup(name, email, password);
    setMsg(ok ? "Registered" : "Failed to register");
    if (ok) {
      const user = await login(email, password);
      if (user?.role === "admin") return nav("/admin");
      nav("/");
    }
  }

  return (
    <div className="max-w-sm mx-auto bg-white rounded-2xl p-6 shadow">
      <h1 className="text-xl font-semibold mb-4">Register</h1>
      <div className="space-y-3">
        <input className="w-full px-3 py-2 rounded-lg border" placeholder="Name"
          value={name} onChange={(e) => setName(e.target.value)} />
        <input className="w-full px-3 py-2 rounded-lg border" placeholder="Email"
          value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="w-full px-3 py-2 rounded-lg border" placeholder="Password" type="password"
          value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="button" onClick={handle} className="w-full px-4 py-2 rounded-xl bg-blue-600 text-white">
          Register
        </button>
        {msg && <div className="text-sm text-gray-700">{msg}</div>}
      </div>
    </div>
  );
}
