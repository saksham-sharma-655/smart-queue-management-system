import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  const navLink = (to, label) => (
    <Link
      to={to}
      onClick={() => setMenuOpen(false)}
      className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
        isActive(to)
          ? "bg-blue-700 text-white"
          : "text-blue-100 hover:bg-blue-700 hover:text-white"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <nav className="bg-blue-600 shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
              <span className="text-blue-600 font-bold text-sm">SQ</span>
            </div>
            <span className="text-white font-bold text-lg tracking-tight">
              Smart Queue
            </span>
          </Link>

          {/* Desktop Nav */}
          {user && (
            <div className="hidden md:flex items-center gap-1">
              {isAdmin() ? (
                <>
                  {navLink("/admin/dashboard", "Dashboard")}
                  {navLink("/admin/counters", "Counters")}
                  {navLink("/admin/queue", "Queue Manager")}
                  {navLink("/admin/users", "Users")}
                </>
              ) : (
                <>
                  {navLink("/dashboard", "Dashboard")}
                  {navLink("/queue/join", "Join Queue")}
                  {navLink("/queue/my-tokens", "My Tokens")}
                </>
              )}
            </div>
          )}

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-white text-sm font-semibold">{user.fullName}</p>
                  <p className="text-blue-200 text-xs">
                    {isAdmin() ? "Administrator" : "User"}
                  </p>
                </div>
                <button
                  onClick={handleLogout}
                  className="bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link to="/login" className="text-blue-100 hover:text-white text-sm font-medium px-3 py-2">
                  Login
                </Link>
                <Link to="/register" className="bg-white text-blue-600 hover:bg-blue-50 text-sm font-semibold px-4 py-2 rounded-lg transition-colors">
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden text-white p-2"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              }
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && user && (
          <div className="md:hidden pb-3 space-y-1">
            {isAdmin() ? (
              <>
                {navLink("/admin/dashboard", "Dashboard")}
                {navLink("/admin/counters", "Counters")}
                {navLink("/admin/queue", "Queue Manager")}
                {navLink("/admin/users", "Users")}
              </>
            ) : (
              <>
                {navLink("/dashboard", "Dashboard")}
                {navLink("/queue/join", "Join Queue")}
                {navLink("/queue/my-tokens", "My Tokens")}
              </>
            )}
            <button onClick={handleLogout} className="w-full text-left px-3 py-2 text-blue-100 hover:bg-blue-700 rounded-lg text-sm font-medium">
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
