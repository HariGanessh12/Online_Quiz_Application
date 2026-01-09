import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import axios from "axios";

const colors = [
  "bg-blue-500",
  "bg-red-500",
  "bg-green-500",
  "bg-yellow-500",
  "bg-purple-500",
];

const Dashboard = () => {
  const [folders, setFolders] = useState([]);
  const [activeFolderId, setActiveFolderId] = useState(null);
  const [questions, setQuestions] = useState([]);

  useEffect(() => {
    fetchFolders();
  }, []);

  const fetchFolders = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/folders");
      console.log("Folders API response:", res.data);

      const folderData = Array.isArray(res.data)
        ? res.data
        : res.data?.folders || [];

      setFolders(folderData);
    } catch (err) {
      console.error("Error fetching folders", err);
      setFolders([]);
    }
  };

  const fetchQuestions = async (folderId) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/folders/${folderId}/questions`);
      setQuestions(res.data);
      setActiveFolderId(folderId);
    } catch (err) {
      console.error("Error fetching questions", err);
    }
  };

  return (
    <div className="p-6 bg-gradient-to-br from-indigo-400 via-purple-400 to-pink-300 min-h-screen">
      <h1 className="text-4xl font-extrabold mb-8 text-center text-white drop-shadow-md">
        Your Quiz Folders
      </h1>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-10">
        {Array.isArray(folders) &&
          folders.map((folder, index) => (
            <motion.div
              key={folder.id || index}
              whileHover={{ scale: 1.05 }}
              className={`rounded-2xl shadow-2xl p-6 text-white font-bold cursor-pointer transition-all duration-300 transform ${colors[index % colors.length]} hover:scale-105`}
              onClick={() => fetchQuestions(folder.id)}
            >
              <h2 className="text-xl text-center">{folder.name}</h2>
            </motion.div>
          ))}
      </div>

      {activeFolderId && (
        <div className="bg-white rounded-2xl shadow-2xl p-6 transition-all duration-300">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-800">
              Questions in Folder
            </h2>
            <Button variant="outline" onClick={() => setActiveFolderId(null)}>
              Back to Folders
            </Button>
          </div>

          {questions.length > 0 ? (
            <ul className="space-y-3">
              {questions.map((q, i) => (
                <li
                  key={q.id || i}
                  className="p-4 bg-gray-100 rounded-lg shadow-sm text-gray-800"
                >
                  <span className="font-medium mr-2">{i + 1}.</span>
                  {q.question}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-600">No questions found in this folder.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
