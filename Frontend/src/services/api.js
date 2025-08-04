import axios from "axios";

const apiClient = axios.create({
  baseURL: "http://127.0.0.1:8000", // Your FastAPI backend URL
  headers: {
    "Content-Type": "application/json",
  },
});

export const logInteractionWithForm = (formData) => {
  return apiClient.post("/interactions/", formData);
};

export const processTextWithAgent = (text) => {
  return apiClient.post("/log_interaction_agent/", { text });
};
