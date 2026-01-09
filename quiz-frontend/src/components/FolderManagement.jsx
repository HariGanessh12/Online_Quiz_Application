import React, { useState, useEffect } from 'react';
import axios from 'axios';

const FolderManagement = () => {
  const [folderName, setFolderName] = useState('');
  const [message, setMessage] = useState('');
  const [folders, setFolders] = useState([]);

  // Function to create a folder
  const createFolder = async () => {
    if (!folderName.trim()) {
      setMessage('Folder name is required.');
      return;
    }

    try {
      const response = await axios.post('http://localhost:8000/api/folders/create', {
        name: folderName,
        questions: [],
      });

      if (response.data.message) {
        setMessage(response.data.message);
        setFolderName('');  // Clear folder name input field
        fetchFolders(); // Reload folders list
      } else {
        setMessage(response.data.error);
      }
    } catch (error) {
      setMessage('Failed to create folder');
    }
  };

  // Fetch all folders
  const fetchFolders = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/folders');
      setFolders(response.data.folders);
    } catch (error) {
      setMessage('Failed to load folders');
    }
  };

  useEffect(() => {
    fetchFolders(); // Fetch folders when component mounts
  }, []);

  return (
    <div className="p-4">
      {/* Folder creation form */}
      <input
        type="text"
        value={folderName}
        onChange={(e) => setFolderName(e.target.value)}
        placeholder="Enter folder name"
        className="p-2 border border-gray-300 rounded"
      />
      <button onClick={createFolder} className="ml-2 p-2 bg-blue-500 text-white rounded">
        Create Folder
      </button>

      <p className="mt-2 text-red-500">{message}</p>

      {/* Display created folders */}
      <div className="mt-4 grid grid-cols-3 gap-4">
        {folders.length === 0 ? (
          <p>No folders created yet.</p>
        ) : (
          folders.map((folder, index) => (
            <div
              key={index}
              className="p-4 bg-gray-200 rounded shadow-md flex flex-col items-center justify-center"
              style={{ backgroundColor: '#f0f8ff' }}
            >
              <h3 className="font-bold">{folder.name}</h3>
              {/* You can add buttons or links here to interact with the folder */}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default FolderManagement;
