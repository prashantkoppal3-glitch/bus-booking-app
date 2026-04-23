import React from "react";
import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <nav className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 text-white font-extrabold text-2xl hover:scale-105 transition">
          🚌 Travel Easy
        </Link>

        {/* Navigation Links */}
        <div className="flex items-center gap-8">
          <Link 
            to="/" 
            className="text-white font-semibold hover:text-yellow-300 transition duration-300"
          >
            🏠 Home
          </Link>
          
          <Link 
            to="/search" 
            className="text-white font-semibold hover:text-yellow-300 transition duration-300"
          >
            🔍 Search Buses
          </Link>

          {token && (
            <>
              <Link 
                to="/my-tickets" 
                className="text-white font-semibold hover:text-yellow-300 transition duration-300"
              >
                🎫 My Tickets
              </Link>

              <Link 
                to="/admin" 
                className="text-white font-semibold hover:text-yellow-300 transition duration-300"
              >
                ⚙️ Admin
              </Link>
            </>
          )}

          {token ? (
            <button 
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg transition duration-300 transform hover:scale-105"
            >
              🚪 Logout
            </button>
          ) : (
            <Link 
              to="/login" 
              className="bg-yellow-400 hover:bg-yellow-500 text-gray-800 font-bold py-2 px-4 rounded-lg transition duration-300 transform hover:scale-105"
            >
              🔑 Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;