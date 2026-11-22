import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import OAuth from "../components/OAuth";
import { api } from "../lib/api";
import { clearError, signInFailure, signInStart, signInSuccess } from "../redux/user/userSlice";

export default function SignIn() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const { loading, error } = useSelector((state) => state.user);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  // Don't show an old error from another page
  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.id]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(signInStart());
    try {
      const user = await api("/auth/signin", { method: "POST", body: formData });
      dispatch(signInSuccess(user));
      navigate(location.state?.from || "/", { replace: true });
    } catch (err) {
      dispatch(signInFailure(err.message));
    }
  };

  return (
    <main className="p-3 max-w-lg mx-auto">
      <h1 className="text-3xl text-center font-semibold my-7">Sign In</h1>
      {location.state?.justSignedUp && (
        <p className="bg-green-100 text-green-800 p-3 rounded-lg mb-4">
          Account created. Please sign in.
        </p>
      )}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
          placeholder="Password"
          aria-label="Password"
          className="border p-3 rounded-lg"
          id="password"
          autoComplete="current-password"
          required
          value={formData.password}
          onChange={handleChange}
        />
        <button
          disabled={loading}
          className="bg-slate-700 text-white p-3 rounded-lg uppercase hover:opacity-95 disabled:opacity-80"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
        <OAuth />
      </form>
      <div className="flex gap-2 mt-5">
        <p>Don&apos;t have an account?</p>
        <Link to="/signup" className="text-blue-700">
          Sign up
        </Link>
      </div>
      {error && <p className="text-red-600 mt-5">{error}</p>}
    </main>
  );
}
