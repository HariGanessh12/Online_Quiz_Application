import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";

const QuizGenerator = ({ setSavedQuestions }) => {
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [numQuestions, setNumQuestions] = useState(5);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const navigate = useNavigate();

const generateQuiz = async () => {
  if (!topic.trim()) {
    setMessage("⚠️ Please enter a topic to continue!");
    return;
  }

  setLoading(true);
  setMessage("");
  try {
    const res = await axios.post("http://localhost:8000/generate", {
      topic,
      difficulty,
      numQuestions,
    });

    console.log("🛰️ Backend response:", res.data);

    const rawText = res.data.generated_text;

    const jsonArrayMatch = rawText.match(/\[\s*{[\s\S]*}\s*\]/);
    if (!jsonArrayMatch) {
      console.error("❌ No valid JSON array found in response.");
      setMessage("⚠️ No questions returned. Try a different topic.");
      setLoading(false);
      return;
    }

    let questions;
    try {
      questions = JSON.parse(jsonArrayMatch[0]);
      console.log("✅ Parsed questions:", questions);
    } catch (parseError) {
      console.error("❌ JSON parse error:", parseError.message);
      setMessage("❌ Error parsing questions. Try again.");
      setLoading(false);
      return;
    }

    if (questions.length === 0) {
      setMessage("⚠️ No questions returned. Try a different topic.");
      setLoading(false);
      return;
    }

    const formatted = questions.map((q) => ({
      question: q.question_text,
      shuffledOptions: shuffleArray(q.options),
      correct_answer: q.answer,
      answer_text: q.answer_text,
      explanation: q.explanation,
    }));

    console.log("🎯 Final formatted questions:", formatted);

    setSavedQuestions(formatted);
    setMessage("🎉 Quiz Ready! Redirecting...");

    setTimeout(() => {
      navigate("/quiz-page", { state: { questions: formatted } });
    }, 1500);
  } catch (err) {
    console.error("❌ Error generating quiz:", err);
    setMessage("❌ Error generating quiz. Try again.");
  } finally {
    setLoading(false);
  }
};

  const shuffleArray = (array) =>
    array
      .map((item) => ({ item, sort: Math.random() })) 
      .sort((a, b) => a.sort - b.sort)
      .map(({ item }) => item);

  const handleNumQuestionsChange = (e) => {
    let value = e.target.value;
    if (value < 1) value = 1;
    if (value > 20) value = 20;
    setNumQuestions(value);
  };

  const handleLogout = () => {
    // Clear authentication data (localStorage, cookies, etc.)
    localStorage.removeItem("authToken"); // Example
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-100 to-purple-300 p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-white w-full max-w-md rounded-3xl shadow-2xl px-8 py-10 text-center"
      >
        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="absolute top-5 right-5 text-purple-700 font-medium underline hover:text-purple-900"
        >
          🚪 Logout
        </button>

        <h1 className="text-4xl font-extrabold text-purple-700 mb-2">Create Quiz 🧠</h1>
        <p className="text-gray-600 text-md mb-6">Enter details to generate your quiz</p>

        <input
          type="text"
          placeholder="📚 Topic (e.g., Space, AI, WW2)"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          aria-label="Enter quiz topic"
          className="w-full text-center text-lg rounded-full border-2 border-purple-400 py-3 px-5 mb-4 outline-none focus:ring-2 focus:ring-purple-500"
        />

        <div className="flex gap-3 mb-4">
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            aria-label="Select difficulty"
            className="w-1/2 text-center text-lg rounded-full border-2 border-purple-400 py-3 px-2 outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="easy">🟢 Easy</option>
            <option value="medium">🟡 Medium</option>
            <option value="hard">🔴 Hard</option>
          </select>

          <input
            type="number"
            min={1}
            max={20}
            placeholder="🔢 No. of Qs"
            value={numQuestions}
            onChange={handleNumQuestionsChange}
            aria-label="Enter number of questions"
            className="w-1/2 text-center text-lg rounded-full border-2 border-purple-400 py-3 px-4 outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={generateQuiz}
          disabled={loading}
          className="w-full bg-purple-600 text-white py-3 rounded-full font-semibold hover:bg-purple-700 transition-all"
        >
          {loading ? "Generating..." : "⚡ Generate Quiz"}
        </motion.button>

        {message && (
          <p className="text-lg mt-4 text-center text-gray-700 font-semibold">{message}</p>
        )}
      </motion.div>
    </div>
  );
};

export default QuizGenerator;
