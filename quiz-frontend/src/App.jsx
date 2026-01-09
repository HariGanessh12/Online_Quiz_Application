import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import QuizGenerator from "./components/QuizGenerator";
import QuizPage from "./components/QuizPage";
import Login from "./components/Login";
import JoinQuiz from "./components/JoinQuiz";
import Dashboard from "./components/Dashboard";
import CreateQuiz from "./components/CreateQuiz";

const AppWrapper = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [savedQuestions, setSavedQuestions] = useState([]);
  const [username, setUsername] = useState("");
  const [isSidebarVisible, setIsSidebarVisible] = useState(false); // For controlling sidebar visibility
  const navigate = useNavigate();
  const location = useLocation(); // To check the current route

  // Check authentication status on initial load
  useEffect(() => {
    const storedAuthStatus = localStorage.getItem("isAuthenticated");
    const storedUsername = localStorage.getItem("username");
    if (storedAuthStatus === "true") {
      setIsAuthenticated(true);
      setUsername(storedUsername || "");
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("isAuthenticated");
    localStorage.removeItem("username");
    setIsAuthenticated(false);
    setUsername("");
    navigate("/login");
  };

  const toggleSidebar = () => {
    setIsSidebarVisible((prevState) => !prevState); // Toggle sidebar visibility
  };

  const isLoginPage = location.pathname === "/login"; // Check if the current route is the login page

  return (
    <div className="min-h-screen flex">
      {/* Sidebar and Hamburger Menu */}
      {isAuthenticated && !isLoginPage && (
        <>
          {/* Hamburger Menu Icon for mobile */}
          <div className="lg:hidden p-4">
            <button onClick={toggleSidebar} className="text-white">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          </div>

          {/* Sidebar Menu */}
          <aside
            className={`lg:w-72 bg-gray-800 text-white p-6 space-y-6 shadow-lg min-h-screen fixed top-0 left-0 transition-all duration-300 ease-in-out transform ${
              isSidebarVisible ? "translate-x-0" : "-translate-x-full"
            } lg:transform-none lg:static rounded-r-lg`}
          >
            {/* Sidebar Header */}
            <h1 className="text-3xl font-semibold mb-6 text-center">📋 Menu</h1>

            {/* Sidebar Links */}
            <div className="space-y-4">
              <Link to="/dashboard" className="flex items-center hover:bg-gray-700 p-3 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 0v4m0-4h4m-4 0H8" />
                </svg>
                <span>Dashboard</span>
              </Link>
              <Link to="/create-quiz" className="flex items-center hover:bg-gray-700 p-3 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
                <span>Create Quiz</span>
              </Link>
              <Link to="/" className="flex items-center hover:bg-gray-700 p-3 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 0v4m0-4h4m-4 0H8" />
                </svg>
                <span>Quiz Generator</span>
              </Link>
              <Link to="/join" className="flex items-center hover:bg-gray-700 p-3 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
                <span>Join Quiz</span>
              </Link>

              <button onClick={handleLogout} className="flex items-center text-red-400 hover:bg-gray-700 p-3 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H3" />
                </svg>
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </>
      )}

      {/* Main Content */}
      <main className={`flex-1 p-6 bg-gradient-to-r from-blue-100 to-white ${isSidebarVisible ? "lg:ml-72" : ""}`}>
        {/* If not authenticated, show "Join Quiz" link */}
        {!isAuthenticated && !isLoginPage && (
          <nav className="flex justify-end mb-6">
            <Link to="/join" className="text-green-600 hover:underline text-lg">Join Quiz</Link>
          </nav>
        )}

        <Routes>
          {/* Home Page with Quiz Generator */}
          <Route
            path="/"
            element={
              isAuthenticated ? (
                <QuizGenerator setSavedQuestions={setSavedQuestions} />
              ) : (
                <Navigate to="/login" />
              )
            }
          />

          {/* Create Quiz Page */}
          <Route
            path="/create-quiz"
            element={
              isAuthenticated ? (
                <CreateQuiz setSavedQuestions={setSavedQuestions} />
              ) : (
                <Navigate to="/login" />
              )
            }
          />

          {/* Dashboard Page */}
          <Route
            path="/dashboard"
            element={
              isAuthenticated ? (
                <Dashboard username={username} savedQuestions={savedQuestions} />
              ) : (
                <Navigate to="/login" />
              )
            }
          />

          {/* Other Routes */}
          <Route path="/login" element={<Login setIsAuthenticated={setIsAuthenticated} setUsername={setUsername} />} />
          <Route path="/quiz-page" element={<QuizPage />} />
          <Route path="/join" element={<JoinQuiz />} />
        </Routes>
      </main>
    </div>
  );
};

export default function App() {
  return (
    <Router>
      <AppWrapper />
    </Router>
  );
}
