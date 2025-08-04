// src/components/AIAssistant.jsx
import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { extractDataWithAI } from "../redux/interactionSlice";

const AIAssistant = () => {
  const dispatch = useDispatch();
  const [inputValue, setInputValue] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const handleLog = () => {
    if (!inputValue.trim()) return;
    setStatusMessage("Processing with AI...");
    dispatch(extractDataWithAI(inputValue))
      .unwrap()
      .then(() => {
        setStatusMessage("Form auto-filled. Please review.");
        setInputValue("");
      })
      .catch((error) => setStatusMessage(`Error: ${error.message}`));
  };

  return (
    <div className="lg:w-1/3 w-full p-6 bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col">
      <h2 className="text-lg font-semibold text-gray-800 mb-2">AI Assistant</h2>
      <p className="text-sm text-gray-500 mb-4">Log interaction via chat</p>

      <div className="flex-grow border rounded-lg p-4 mb-4 bg-gray-50 text-gray-600">
        {/* This area could be used for chat history in the future */}
        Log interaction details here (e.g., "Met Dr. Smith, discussed Product X
        efficacy, positive sentiment, shared brochure") or ask for help.
        {statusMessage && <p className="mt-4 text-blue-600">{statusMessage}</p>}
      </div>

      <div className="flex items-center gap-2">
        <input
          type="text"
          className="flex-grow p-2 border border-gray-300 rounded-md"
          placeholder="Describe interaction..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleLog()}
        />
        <button
          onClick={handleLog}
          className="px-4 py-2 bg-gray-800 text-white font-semibold rounded-lg hover:bg-gray-900"
        >
          Log
        </button>
      </div>
    </div>
  );
};

export default AIAssistant;
