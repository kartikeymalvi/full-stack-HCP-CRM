# # hcp_crm_backend/langgraph_agent/agent.py

# import os
# import httpx
# import json
# from typing import TypedDict, List, Optional

# # Pydantic and LangChain Core Imports
# from pydantic import BaseModel, Field
# from langchain_core.tools import tool
# from langchain_core.messages import AIMessage, ToolMessage, SystemMessage

# # LangChain Community and Graph Imports
# from langchain_groq import ChatGroq
# from langgraph.graph import StateGraph, END
# from langgraph.prebuilt import ToolNode

# # --- API Key Check ---
# groq_api_key = os.getenv("GROQ_API_KEY")
# if not groq_api_key:
#     raise ValueError("FATAL ERROR: GROQ_API_KEY not found.")

# # --- 1. Define Schemas for All Agent Tools ---

# class SearchHCPInteractionSchema(BaseModel):
#     """Use this tool FIRST to check if an interaction for a given HCP already exists."""
#     hcp_name: str = Field(..., description="The full name of the healthcare professional to search for.")

# # FIX 1: Complete the schemas to match your form/database
# class LogInteractionSchema(BaseModel):
#     """Use this tool to log a NEW interaction if no previous interaction was found for the HCP."""
#     hcp_name: str = Field(...)
#     interaction_type: str = Field(...)
#     date: Optional[str] = Field(None)
#     interaction_time: Optional[str] = Field(None)
#     attendees: Optional[str] = Field(None)
#     topics_discussed: str = Field(...)
#     materials_shared: Optional[str] = Field(None)
#     sentiment: str = Field(...)
#     outcomes: Optional[str] = Field(None)
    
# class EditInteractionSchema(BaseModel):
#     """Use this tool to update an EXISTING interaction if a previous one was found for the HCP."""
#     hcp_name: str = Field(..., description="The name of the HCP whose interaction needs editing.")
#     interaction_type: Optional[str] = Field(None)
#     date: Optional[str] = Field(None)
#     interaction_time: Optional[str] = Field(None)
#     attendees: Optional[str] = Field(None)
#     topics_discussed: Optional[str] = Field(None)
#     materials_shared: Optional[str] = Field(None)
#     sentiment: Optional[str] = Field(None)
#     outcomes: Optional[str] = Field(None)

# # FIX 2: Add the FinalAnswer tool schema
# class FinalAnswerSchema(BaseModel):
#     """Use this tool to provide the final confirmation when the entire task is complete."""
#     answer: str = Field(..., description="The final confirmation message for the user.")

# # --- 2. Define All Tool Functions ---

# @tool("search_hcp_interaction_tool", args_schema=SearchHCPInteractionSchema)
# def search_hcp_interaction_tool(hcp_name: str) -> str:
#     """Searches for the latest interaction for a given HCP."""
#     print(f"--- TOOL: Searching for {hcp_name} ---")
#     url = f"http://127.0.0.1:8000/interactions/search_latest/?hcp_name={hcp_name}"
#     try:
#         response = httpx.get(url, timeout=10.0)
#         if response.status_code == 404:
#             return f"No previous interaction found for {hcp_name}."
#         response.raise_for_status()
#         return json.dumps(response.json())
#     except Exception as e:
#         return f"Error searching for HCP: {str(e)}"

# @tool("log_interaction_tool", args_schema=LogInteractionSchema)
# def log_interaction_tool(**kwargs) -> str:
#     """Logs a new interaction."""
#     print("--- TOOL: Logging new interaction ---")
#     url = "http://127.0.0.1:8000/interactions/"
#     try:
#         response = httpx.post(url, json=kwargs, timeout=10.0)
#         response.raise_for_status()
#         return json.dumps(response.json()) # Return the full data
#     except Exception as e:
#         return json.dumps({"error": f"Error logging interaction: {str(e)}"})

# @tool("edit_interaction_tool", args_schema=EditInteractionSchema)
# def edit_interaction_tool(hcp_name: str, **kwargs) -> str:
#     """Edits an existing interaction."""
#     print(f"--- TOOL: Editing interaction for {hcp_name} ---")
#     url = f"http://127.0.0.1:8000/interactions/edit_by_hcp_name/?hcp_name={hcp_name}"
#     payload = {k: v for k, v in kwargs.items() if v is not None}
#     try:
#         response = httpx.put(url, json=payload, timeout=10.0)
#         response.raise_for_status()
#         return json.dumps(response.json()) # Return the full data
#     except Exception as e:
#         return json.dumps({"error": f"Error editing interaction: {str(e)}"})

# # FIX 3: Add the FinalAnswer tool function
# @tool("final_answer_tool", args_schema=FinalAnswerSchema)
# def final_answer_tool(answer: str) -> str:
#     """A tool to signify the end of the process."""
#     print("--- FINAL ANSWER TOOL CALLED ---")
#     return json.dumps({"status": "success", "message": answer})

# # --- 3. Define Agent Graph with an Intelligent Router ---

# # --- 3. Define Agent Graph ---

# class AgentState(TypedDict):
#     messages: List

# # --- FIX 1: Simplify the tool list ---
# tools = [log_interaction_tool, edit_interaction_tool, final_answer_tool]
# tool_node = ToolNode(tools)
# llm = ChatGroq(model="gemma2-9b-it", groq_api_key=groq_api_key).bind_tools(tools)

# def agent_node(state):
#     return {"messages": [llm.invoke(state['messages'])]}

# # --- FIX 2: Use the simpler router ---
# def router(state: AgentState) -> str:
#     last_message = state['messages'][-1]
#     if not last_message.tool_calls or last_message.tool_calls[0]['name'] == "final_answer_tool":
#         return "end"
#     return "tools"

# graph = StateGraph(AgentState)
# graph.add_node("agent", agent_node)
# graph.add_node("tools", tool_node)
# graph.set_entry_point("agent")
# graph.add_conditional_edges("agent", router, {"tools": "tools", "end": END})
# graph.add_edge("tools", "agent")
# runnable_agent = graph.compile()

# # --- 4. Define Agent Runner ---

# def run_smart_agent(natural_language_input: str) -> dict:
#     # --- FIX 3: Use the more forceful, keyword-based prompt ---
#     system_prompt = (
#         "You are an expert CRM assistant. Your job is to decide whether to log a new interaction or edit an existing one. "
#         "You MUST follow these rules:\n"
#         "1.  **Analyze the user's input for keywords.**\n"
#         "2.  If the input contains words like 'correction', 'edit', 'update', or 'fix', you **MUST** use the `edit_interaction_tool`.\n"
#         "3.  For all other requests describing an event, you **MUST** use the `log_interaction_tool`.\n"
#         "4.  After the log or edit tool is called, you **MUST** use the `final_answer_tool` to confirm completion.\n"
#         "Do not deviate from this plan."
#     )
#     initial_state = {"messages": [SystemMessage(content=system_prompt), AIMessage(content=natural_language_input, role="user")]}
    
#     try:
#         final_state = runnable_agent.invoke(initial_state, {"recursion_limit": 5})
        
#         data_from_tool = None
#         for msg in reversed(final_state['messages']):
#             if isinstance(msg, ToolMessage) and msg.name in ["log_interaction_tool", "edit_interaction_tool"]:
#                 data_from_tool = json.loads(msg.content)
#                 break
        
#         confirmation_msg = "Request processed."
#         last_ai_msg = final_state['messages'][-1]
#         if last_ai_msg.tool_calls and last_ai_msg.tool_calls[0]['name'] == "final_answer_tool":
#             confirmation_msg = last_ai_msg.tool_calls[0]['args']['answer']
#         elif last_ai_msg.content:
#             confirmation_msg = last_ai_msg.content

#         return {"answer": confirmation_msg, "data_logged": data_from_tool}

#     except Exception as e:
#         return {"error": str(e)}
# hcp_crm_backend/langgraph_agent/agent.py
import os
from pydantic import BaseModel, Field
from typing import Optional
from langchain_groq import ChatGroq
import re

groq_api_key = os.getenv("GROQ_API_KEY")
if not groq_api_key:
    raise ValueError("FATAL ERROR: GROQ_API_KEY not found.")

class ExtractedHCPInteraction(BaseModel):
    hcp_name: str = Field(..., description="The full name of the healthcare professional.")
    interaction_type: str = Field(..., description="The type of meeting, e.g., 'Meeting', 'Phone Call'.")
    date: Optional[str] = Field(None, description="The date in YYYY-MM-DD format.")
    time: Optional[str] = Field(None, description="The time of the interaction, e.g., '2:00 PM'.")
    attendees: Optional[str] = Field(None, description="Other attendees.")
    topics_discussed: str = Field(..., description="A summary of the conversation.")
    materials_shared: Optional[str] = Field(None, description="Materials provided.")
    sentiment: str = Field(..., description="The HCP's sentiment: 'Positive', 'Neutral', or 'Negative'.")
    outcomes: Optional[str] = Field(None, description="Next steps.")
    # Add any other fields from your form here

llm = ChatGroq(model="gemma2-9b-it", groq_api_key=groq_api_key).with_structured_output(ExtractedHCPInteraction)

def extract_interaction_data(natural_language_input: str) -> dict:
    print("--- EXTRACTOR AGENT RUNNING ---")
    system_prompt = "You are an expert data extraction assistant. Parse the user's text and fill out the fields of the ExtractedHCPInteraction schema as completely as possible."
    prompt = [("system", system_prompt), ("human", natural_language_input)]
    try:
        structured_response = llm.invoke(prompt)
        extracted_data = structured_response.model_dump()
        
        # Manual check for time if the AI missed it
        if not extracted_data.get("time"):
            time_pattern = r'\b(\d{1,2}:\d{2})\s*(AM|PM|am|pm)?\b'
            match = re.search(time_pattern, natural_language_input, re.IGNORECASE)
            if match:
                extracted_data["time"] = match.group(0).upper()
        
        return extracted_data
    except Exception as e:
        print(f"!!! ERROR DURING LLM EXTRACTION: {e} !!!")
        return {"error": str(e)}