import { useState } from "react";
import { GoogleAuthProvider, getAuth, signInWithPopup } from "firebase/auth";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { app, isFirebaseConfigured } from "../firebase";
import { signInSuccess } from "../redux/user/userSlice";
import { api } from "../lib/api";

export default function OAuth() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  if (!isFirebaseConfigured) return null; // hide the button when Google sign-in isn't set up

  const handleGoogleClick = async () => {
    setError(null);
    setLoading(true);
    try {
      const result = await signInWithPopup(getAuth(app), new GoogleAuthProvider());
      const user = await api("/auth/google", {
        method: "POST",
        body: {
          name: result.user.displayName,
          email: result.user.email,
          photo: result.user.photoURL,
        },
      });
      dispatch(signInSuccess(user));
      navigate("/");
    } catch (err) {
      if (err.code !== "auth/popup-closed-by-user") {
        setError(err.message || "Could not sign in with Google");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={handleGoogleClick}
        type="button"
        disabled={loading}
        className="bg-red-700 text-white p-3 rounded-lg uppercase hover:opacity-95 disabled:opacity-80"
      >
        {loading ? "Signing in..." : "Continue with Google"}
      </button>
      {error && <p className="text-red-600 text-sm">{error}</p>}
    </>
  );
}
