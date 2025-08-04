# AI-powered HCP CRM – Interaction Logging System

A modern, AI-integrated CRM module for the Life Sciences domain, built to streamline HCP (Healthcare Professional) interactions. The system uses LLM agents to extract structured data from natural language input and supports full CRUD functionality with a sleek frontend interface.

## Features

- AI Assistant that converts natural language into structured interaction logs using LangGraph + Gemini 2.5.
- Structured form for logging and editing HCP interactions.
- Recent Interactions Panel to view and update existing logs.
- FastAPI Backend with Pydantic schemas and MySQL integration.
- React + Redux Frontend with intelligent form handling and state management.

## Tech Stack

| Layer      | Technology                          |
|------------|--------------------------------------|
| Frontend   | React, Redux, TailwindCSS            |
| Backend    | FastAPI, Python, Pydantic            |
| AI Agent   | LangGraph (Gemini 2.5 via Groq)      |
| Database   | MySQL                                |
| Integration| REST APIs (FastAPI ↔️ React)         |

## Local Setup Instructions

### 1. Backend (FastAPI + LangGraph Agent)

cd hcp_crm_backend
python -m venv venv
source venv/bin/activate  # For Linux/macOS
venv\Scripts\activate     # For Windows
pip install -r requirements.txt
uvicorn main:app --reload

### 2. frontend (React + Redux)
cd hcp_crm_frontend
npm install
npm start