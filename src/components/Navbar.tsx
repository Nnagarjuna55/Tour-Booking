import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import logo from "../assets/logo.svg";
import { useState } from "react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  return (
    <header className="border-b bg-white">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <img src={logo} alt="logo" className="h-7 w-7" />
          <span className="font-semibold">Tour Booking</span>
        </Link>

        <nav className="flex items-center gap-4">
          <NavLink to="/" className={({isActive}) => isActive ? "text-blue-600" : "text-gray-700"}>
            Home
          </NavLink>
          {user && (
            <>
              <NavLink to="/bookings" className={({isActive}) => isActive ? "text-blue-600" : "text-gray-700"}>
                My Bookings
              </NavLink>
              {user.role === "admin" && (
                <NavLink to="/admin" className={({isActive}) => isActive ? "text-blue-600" : "text-gray-700"}>
                  Admin
                </NavLink>
              )}
            </>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {!user ? (
            <>
              <button type="button" onClick={() => nav('/login')} className="px-3 py-1.5 rounded-lg border">
                Login
              </button>
              <button type="button" onClick={() => nav('/register')} className="px-3 py-1.5 rounded-lg bg-blue-600 text-white">
                Register
              </button>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-700">Hi, {user.name}</span>
              <button type="button" onClick={() => { logout(); nav('/'); }} className="px-3 py-1.5 rounded-lg border">
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
