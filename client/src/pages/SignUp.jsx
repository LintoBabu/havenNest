import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import OAuth from "../components/OAuth";
import { api } from "../lib/api";

export default function SignUp() {
  const [formData, setFormData] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.id]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api("/auth/signup", { method: "POST", body: formData });
      navigate("/signin", { state: { justSignedUp: true } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="p-3 max-w-lg mx-auto">
      <h1 className="text-3xl text-center font-semibold my-7">Sign Up</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input
          type="text"
          placeholder="Username"
          aria-label="Username"
          className="border p-3 rounded-lg"
          id="username"
          autoComplete="username"
          required
          minLength={3}
          maxLength={30}
          value={formData.username}
          onChange={handleChange}
        />
        <input
          type="email"
          placeholder="Email"
          aria-label="Email"
          className="border p-3 rounded-lg"
          id="email"
          autoComplete="email"
          required
          value={formData.email}
          onChange={handleChange}
        />
        <input
          type="password"
          placeholder="Password (min 6 characters)"
          aria-label="Password"
          className="border p-3 rounded-lg"
          id="password"
          autoComplete="new-password"
          required
          minLength={6}
          value={formData.password}
          onChange={handleChange}
        />
        <button
          disabled={loading}
          className="bg-slate-700 text-white p-3 rounded-lg uppercase hover:opacity-95 disabled:opacity-80"
        >
          {loading ? "Creating account..." : "Sign Up"}
        </button>
        <OAuth />
      </form>
      <div className="flex gap-2 mt-5">
        <p>Have an account?</p>
        <Link to="/signin" className="text-blue-700">
          Sign in
        </Link>
      </div>
      {error && <p className="text-red-600 mt-5">{error}</p>}
    </main>
  );
}
