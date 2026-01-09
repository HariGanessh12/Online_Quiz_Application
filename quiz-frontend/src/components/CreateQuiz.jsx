import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import axios from "axios";

const CreateQuiz = () => {
  const [folders, setFolders] = useState([]);
  const [newFolderName, setNewFolderName] = useState("");
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [questionText, setQuestionText] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [answer, setAnswer] = useState("");
  const [aiQuestions, setAiQuestions] = useState([]);
  const [aiTopic, setAiTopic] = useState("");
  const [numOfQuestions, setNumOfQuestions] = useState(5);
  const [difficulty, setDifficulty] = useState("medium");
  const [loading, setLoading] = useState(false);
  const [existingQuestions, setExistingQuestions] = useState([]);

  useEffect(() => {
    fetchFolders();
  }, []);

  const fetchFolders = async () => {
    try {
      const res = await axios.get("http://localhost:8000/api/folders");
      setFolders(res.data.folders || []);
    } catch (error) {
      console.error("Failed to fetch folders", error);
    }
  };

  const fetchQuestionsInFolder = async (folderName) => {
    try {
      const res = await axios.get(`http://localhost:8000/api/folders/${folderName}/questions`);
      setExistingQuestions(res.data.questions || []);
    } catch (error) {
      console.error("Failed to fetch questions", error);
    }
  };

  const handleSelectFolder = (folderName) => {
    setSelectedFolder(folderName);
    fetchQuestionsInFolder(folderName);
  };

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return alert("Enter folder name");
    setLoading(true);
    try {
      await axios.post("http://localhost:8000/api/folders/create", { name: newFolderName });
      setNewFolderName("");
      fetchFolders();
      alert("Folder created!");
    } catch (error) {
      alert("Failed to create folder");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteFolder = async (folderName) => {
    try {
      await axios.delete(`http://localhost:8000/api/folders/${folderName}`);
      fetchFolders();
      alert("Folder deleted!");
    } catch (error) {
      alert("Failed to delete folder");
    }
  };

  const handleAddQuestion = async () => {
    if (!selectedFolder) return alert("Select a folder first.");
    if (!questionText.trim() || options.some((opt) => !opt.trim()) || !answer.trim()) {
      return alert("Please fill all fields.");
    }
  
    const questionPayload = {
      question_text: questionText,
      options: options,
      answer: answer,
    };
  
    console.log("📤 Manual Question Payload:", questionPayload);
  
    try {
      const res = await axios.post(
        `http://localhost:8000/api/folders/${selectedFolder}/add_question`,
        questionPayload,
        { headers: { "Content-Type": "application/json" } }
      );
      alert("✅ Question added!");
      setQuestionText("");
      setOptions(["", "", "", ""]);
      setAnswer("");
      fetchQuestionsInFolder(selectedFolder);
    } catch (error) {
      console.error("❌ Error adding manual question:", error.response?.data || error.message);
      alert("❌ Failed to add question: " + (error.response?.data?.detail || "Unknown error"));
    }
  };
    
  const handleGenerateAIQuestions = async () => {
    if (!aiTopic.trim()) return alert("Please enter a topic for AI question generation");
    setLoading(true);
    try {
      const res = await axios.post("http://localhost:8000/generate", {
        topic: aiTopic,
        difficulty,
        num_questions: numOfQuestions,
      });
      setAiQuestions(res.data.questions || []);
    } catch (error) {
      console.error("Error generating AI questions", error);
      alert("Failed to generate AI questions");
    } finally {
      setLoading(false);
    }
  };

  const handleAddAIQuestion = async (question) => {
    if (!selectedFolder) return alert("Select a folder first.");

    console.log("🧪 Raw AI Question object:", question);
  
    const aiPayload = {
      question_text: question.question || "",  // 👈 Rename to match backend expectation
      options: question.options || [],
      answer: question.answer || "",
    };
    
    
  
    console.log("📤 AI Question Payload:", aiPayload);
  
    try {
      const res = await axios.post(
        `http://localhost:8000/api/folders/${selectedFolder}/add_question`,
        aiPayload,
        { headers: { "Content-Type": "application/json" } }
      );
      alert("✅ AI question added!");
      fetchQuestionsInFolder(selectedFolder);
    } catch (error) {
      console.error("❌ Error adding AI question:", error.response?.data || error.message);
      alert("❌ Failed to add AI question: " + (error.response?.data?.detail || "Unknown error"));
    }
  };
    
  
  return (
    <div className="min-h-screen p-8 bg-gray-100 text-gray-800">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-center">Create or Select Quiz Folder</h1>

        {/* Folders Section */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
          {folders.map((folder) => (
            <div key={folder.name} className="border rounded-lg bg-white p-4 shadow">
              <div
                onClick={() => handleSelectFolder(folder.name)}
                className={`cursor-pointer font-semibold text-center py-2 rounded ${
                  selectedFolder === folder.name ? "bg-blue-200" : "hover:bg-gray-200"
                }`}
              >
                {folder.name}
              </div>
              <div className="flex justify-between mt-2">
                <Button size="sm" onClick={() => handleDeleteFolder(folder.name)}>
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Create Folder Input */}
        <div className="flex gap-4 mb-6">
          <Input
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="New Folder Name"
          />
          <Button onClick={handleCreateFolder} disabled={loading}>
            {loading ? "Creating..." : "Create Folder"}
          </Button>
        </div>

        {/* Manual Question Form */}
        {selectedFolder && (
          <div className="bg-white rounded-lg p-6 mb-6 shadow">
            <h2 className="text-xl font-semibold mb-4">Add Manual Question to <span className="text-blue-600">{selectedFolder}</span></h2>
            <Input
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="Question text"
              className="mb-3"
            />
            {options.map((option, idx) => (
              <Input
                key={idx}
                value={option}
                onChange={(e) => {
                  const newOptions = [...options];
                  newOptions[idx] = e.target.value;
                  setOptions(newOptions);
                }}
                placeholder={`Option ${idx + 1}`}
                className="mb-3"
              />
            ))}
            <Input
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Correct answer"
              className="mb-3"
            />
            <Button onClick={handleAddQuestion}>Add Question</Button>
          </div>
        )}

        {/* AI Question Generator */}
        {selectedFolder && (
          <div className="bg-white rounded-lg p-6 mb-6 shadow">
            <h2 className="text-xl font-semibold mb-4">Generate AI Questions</h2>
            <Input
              value={aiTopic}
              onChange={(e) => setAiTopic(e.target.value)}
              placeholder="Enter topic"
              className="mb-3"
            />
            <div className="mb-3">
              <label className="block mb-1 font-medium">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full p-2 border rounded"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <div className="mb-3">
              <label className="block mb-1 font-medium">Number of Questions</label>
              <Input
                type="number"
                value={numOfQuestions}
                onChange={(e) => setNumOfQuestions(e.target.value)}
                className="w-full"
              />
            </div>
            <Button onClick={handleGenerateAIQuestions} disabled={loading}>
              {loading ? "Generating..." : "Generate Questions"}
            </Button>
            <div className="mt-4 space-y-4">
              {aiQuestions.length > 0 && (
                <>
                  <h3 className="font-semibold">Generated AI Questions:</h3>
                  {aiQuestions.map((question, idx) => (
                    <div key={idx} className="border p-3 rounded bg-gray-50">
                      <div className="mb-2 font-medium">{question.question}</div>
                      <ul className="list-disc list-inside text-sm mb-2">
                        {question.options.map((opt, i) => (
                          <li key={i}>{opt}</li>
                        ))}
                      </ul>
                      <Button size="sm" onClick={() => handleAddAIQuestion(question)}>
                        Add to Folder
                      </Button>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        )}

        {/* Existing Questions */}
        {selectedFolder && existingQuestions.length > 0 && (
          <div className="bg-white rounded-lg p-6 mb-6 shadow">
            <h2 className="text-xl font-semibold mb-4">Questions in <span className="text-green-600">{selectedFolder}</span></h2>
            {existingQuestions.map((q, i) => (
              <div key={i} className="mb-4 p-4 border rounded bg-gray-50">
                <div className="font-medium">{q.question_text}</div>
                <ul className="list-disc list-inside text-sm text-gray-700 mt-2">
                  {q.options.map((opt, j) => (
                    <li key={j}>{opt}</li>
                  ))}
                </ul>
                <div className="mt-1 text-sm text-green-600">Answer: {q.answer}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CreateQuiz;
