import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const Login = ({ setIsAuthenticated, setUsername }) => {
  const [username, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();

    // Basic validation
    if (!username || !password) {
      setError("Both fields are required.");
      return;
    }

    setIsSubmitting(true);
    setError("");

    // Simulate backend authentication (replace with actual API call)
    setTimeout(() => {
      if (username === "admin" && password === "password") {
        // If credentials are correct
        localStorage.setItem("isAuthenticated", true);
        localStorage.setItem("username", username);
        setIsAuthenticated(true);
        setUsername(username);
        navigate("/");
      } else {
        setError("Invalid username or password.");
      }
      setIsSubmitting(false);
    }, 1000); // Simulate API delay
  };

  return (
    <div className="flex justify-center items-center min-h-screen">
      <form onSubmit={handleLogin} className="p-6 border rounded shadow-lg w-96">
        <h2 className="text-xl mb-4">Login</h2>
        <div className="mb-4">
          <label htmlFor="username" className="block text-sm">Username:</label>
          <input
            type="text"
            id="username"
            value={username}
            onChange={(e) => setUserName(e.target.value)}
            className="w-full p-2 border rounded"
          />
        </div>
        <div className="mb-4">
          <label htmlFor="password" className="block text-sm">Password:</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-2 border rounded"
          />
        </div>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button
          type="submit"
          className={`w-full py-2 mt-4 ${isSubmitting ? "bg-gray-400" : "bg-blue-600"} text-white`}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
};

export default Login;
