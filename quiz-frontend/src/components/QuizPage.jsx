import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { motion } from "framer-motion";

const QuizPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const questions = location.state?.questions || [];

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState("");
  const [showResult, setShowResult] = useState(false);

  const handleOptionClick = (option) => {
    setSelectedOption(option);
    const correct = questions[currentQuestion].correct_answer;
    if (option === correct) {
      setScore((prev) => prev + 1);
    }

    setTimeout(() => {
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion((prev) => prev + 1);
        setSelectedOption("");
      } else {
        setShowResult(true);
      }
    }, 800);
  };

  const handleGoHome = () => {
    navigate("/home");
  };

  if (questions.length === 0) {
    return (
      <p className="text-center mt-20 text-lg">
        ⚠️ No quiz data available. Please go back and generate a quiz.
      </p>
    );
  }

  const current = questions[currentQuestion];

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-100 to-pink-200 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
        className="bg-white p-10 rounded-3xl shadow-xl w-full max-w-xl text-center"
      >
        {showResult ? (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl font-bold text-green-700 mb-4">🎉 Quiz Completed!</h2>
            <p className="text-xl text-gray-700 mb-6">
              Your Score: <span className="font-semibold">{score}</span> / {questions.length}
            </p>
            <button
              onClick={handleGoHome}
              className="bg-purple-600 text-white px-6 py-3 rounded-full hover:bg-purple-700 transition-all"
            >
              🔙 Go to Home
            </button>
          </motion.div>
        ) : (
          <>
            <h2 className="text-2xl font-bold text-purple-700 mb-2">
              Question {currentQuestion + 1} of {questions.length}
            </h2>

            <p className="text-lg text-gray-700 mb-6">
              {current?.question || "⚠️ Question not available"}
            </p>

            <div className="grid gap-4">
              {current?.shuffledOptions?.map((option, index) => {
                const isCorrect = selectedOption && option === current.correct_answer;
                const isWrong = selectedOption && option === selectedOption && !isCorrect;

                return (
                  <motion.button
                    key={index}
                    whileTap={{ scale: 0.95 }}
                    disabled={!!selectedOption}
                    onClick={() => handleOptionClick(option)}
                    className={`w-full px-4 py-3 rounded-full font-medium border transition-all ${
                      selectedOption
                        ? isCorrect
                          ? "bg-green-500 text-white"
                          : isWrong
                          ? "bg-red-500 text-white"
                          : "bg-gray-200 text-gray-700"
                        : "bg-white hover:bg-purple-100 border-purple-300"
                    }`}
                  >
                    {option}
                  </motion.button>
                );
              })}
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
};

export default QuizPage;
