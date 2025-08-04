import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

const API_URL = "http://127.0.0.1:8000";

// --- ASYNC THUNKS (for API calls) ---

// This thunk will be called by the AI Assistant to extract data
export const extractDataWithAI = createAsyncThunk(
  "interaction/extractDataWithAI",
  async (text, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/extract_from_text/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await response.json();
      if (!response.ok)
        return rejectWithValue(data.detail || "AI extraction failed.");
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// This thunk saves the form data (handles both create and edit)
export const saveInteraction = createAsyncThunk(
  "interaction/saveInteraction",
  async (interactionData, { getState, dispatch, rejectWithValue }) => {
    const { isEditMode, editId } = getState().interaction.form;
    const url = isEditMode
      ? `${API_URL}/interactions/${editId}`
      : `${API_URL}/interactions/`;
    const method = isEditMode ? "PUT" : "POST";

    const dataToSend = {
      ...interactionData,
      interaction_time: interactionData.time,
    };
    delete dataToSend.time;

    try {
      const response = await fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dataToSend),
      });
      const data = await response.json();
      if (!response.ok)
        return rejectWithValue(data.detail || "Failed to save interaction.");

      // After a successful save, refresh the list of interactions
      dispatch(fetchInteractions());
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// This thunk fetches the list of recent interactions
export const fetchInteractions = createAsyncThunk(
  "interaction/fetchInteractions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/interactions/`);
      if (!response.ok) throw new Error("Server error!");
      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// --- THE SLICE ---
const initialFormData = {
  hcp_name: "",
  interaction_type: "Meeting",
  date: "",
  time: "",
  attendees: "",
  topics_discussed: "",
  materials_shared: "",
  samples_distributed: "",
  sentiment: "Neutral",
  outcomes: "",
  follow_up_actions: "",
};

const interactionSlice = createSlice({
  name: "interaction",
  initialState: {
    form: initialFormData,
    list: [],
    isEditMode: false,
    editId: null,
    status: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
  },
  reducers: {
    updateFormField(state, action) {
      const { field, value } = action.payload;
      state.form[field] = value;
    },
    loadInteractionForEdit(state, action) {
      state.form = action.payload;
      state.isEditMode = true;
      state.editId = action.payload.id;
    },
    resetForm(state) {
      state.form = initialFormData;
      state.isEditMode = false;
      state.editId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(extractDataWithAI.fulfilled, (state, action) => {
        // Merge AI data into the form, but don't change edit mode
        state.form = { ...state.form, ...action.payload };
      })
      .addCase(saveInteraction.fulfilled, (state) => {
        // After saving, reset the form to its initial state
        state.form = initialFormData;
        state.isEditMode = false;
        state.editId = null;
      })
      .addCase(fetchInteractions.fulfilled, (state, action) => {
        state.list = action.payload;
      });
  },
});

export const { updateFormField, loadInteractionForEdit, resetForm } =
  interactionSlice.actions;
export default interactionSlice.reducer;
