import React, { useState } from "react";

const JoinQuiz = () => {
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleOTPChange = (e) => {
    setOtp(e.target.value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!otp) {
      setError("OTP cannot be empty.");
      return;
    }

    if (!/^\d+$/.test(otp)) {
      setError("OTP must be a numeric value.");
      return;
    }

    setError(""); // Clear previous errors
    setIsSubmitting(true);

    // Simulate OTP validation API call
    setTimeout(() => {
      if (otp === "123456") {
        // OTP validated successfully
        alert("OTP validated successfully!");
      } else {
        setError("Invalid OTP, please try again.");
      }
      setIsSubmitting(false);
    }, 1000); // Simulate network delay
  };

  return (
    <div className="flex justify-center items-center min-h-screen">
      <form onSubmit={handleSubmit} className="p-6 border rounded shadow-lg">
        <h2 className="text-xl mb-4">Join Quiz</h2>
        <div className="mb-4">
          <label htmlFor="otp" className="block text-sm">Enter OTP:</label>
          <input
            type="text"
            id="otp"
            value={otp}
            onChange={handleOTPChange}
            className="w-full p-2 border rounded"
          />
        </div>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button
          type="submit"
          className={`w-full py-2 mt-4 ${isSubmitting ? "bg-gray-400" : "bg-blue-600"} text-white`}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Validating..." : "Join Quiz"}
        </button>
      </form>
    </div>
  );
};

export default JoinQuiz;
