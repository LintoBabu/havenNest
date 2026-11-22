import { useEffect, useState } from "react";
import { FaSearch } from "react-icons/fa";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

const navClass = ({ isActive }) =>
  `hidden sm:inline hover:underline ${isActive ? "text-slate-900 font-semibold" : "text-slate-700"}`;

export default function Header() {
  const { currentUser } = useSelector((state) => state.user);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  // Keep the box in sync with the URL, e.g. when opening a shared /search link
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSearchTerm(params.get("searchTerm") || "");
  }, [location.search]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(location.pathname === "/search" ? location.search : "");
    params.set("searchTerm", searchTerm.trim());
    navigate(`/search?${params.toString()}`);
  };

  return (
    <header className="bg-slate-200 shadow-md sticky top-0 z-20">
      <div className="flex justify-between items-center max-w-6xl mx-auto p-3 gap-3">
        <Link to="/" aria-label="HavenNest home">
          <h1 className="font-bold text-sm sm:text-xl flex flex-wrap">
            <span className="text-slate-500">Haven</span>
            <span className="text-slate-700">Nest</span>
          </h1>
        </Link>

        <form onSubmit={handleSubmit} className="bg-slate-100 p-3 rounded-lg flex items-center" role="search">
          <input
            type="text"
            placeholder="Search..."
            aria-label="Search listings"
            className="bg-transparent focus:outline-none w-24 sm:w-64"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button type="submit" aria-label="Search">
            <FaSearch className="text-slate-600" />
          </button>
        </form>

        <nav className="flex gap-4 items-center">
          <NavLink to="/" end className={navClass}>
            Home
          </NavLink>
          <NavLink to="/about" className={navClass}>
            About
          </NavLink>
          {currentUser ? (
            <Link to="/profile" aria-label="Your profile">
              <img
                className="rounded-full h-7 w-7 object-cover"
                src={currentUser.avatar}
                alt={currentUser.username}
                referrerPolicy="no-referrer"
              />
            </Link>
          ) : (
            <NavLink to="/signin" className="text-slate-700 hover:underline">
              Sign in
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}
