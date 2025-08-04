import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import StructuredForm from "./components/StructuredForm";
import AIAssistant from "./Components/AIAssistant";

import {
  updateFormField,
  resetForm,
  loadInteractionForEdit,
  fetchInteractions,
} from "./redux/interactionSlice";

function App() {
  const dispatch = useDispatch();

  // 👇 Redux state
  const formData = useSelector((state) => state.interaction.form);
  const isEditMode = useSelector((state) => state.interaction.isEditMode);
  const editId = useSelector((state) => state.interaction.editId);
  const interactions = useSelector((state) => state.interaction.list);

  // 👇 Fetch interactions on mount
  useEffect(() => {
    dispatch(fetchInteractions());
  }, [dispatch]);

  // 👇 Handle form field updates
  const handleFormChange = (field, value) => {
    dispatch(updateFormField({ field, value }));
  };

  // 👇 On success (after save)
  const handleFormSuccess = () => {
    dispatch(resetForm());
    dispatch(fetchInteractions());
  };

  // 👇 For "Edit" button on recent items
  const handleEditClick = (interaction) => {
    dispatch(loadInteractionForEdit(interaction));
  };

  return (
    <div className="h-screen w-full bg-gray-100 flex flex-col p-4 sm:p-6 lg:p-8 font-sans">
      <header className="flex-shrink-0 mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Log HCP Interaction
        </h1>
      </header>

      <div className="flex-grow flex flex-col lg:flex-row gap-6 overflow-hidden">
        {/* LEFT SIDE: STRUCTURED FORM */}
        <StructuredForm
          formData={formData}
          onFormChange={handleFormChange}
          onFormSuccess={handleFormSuccess}
          interactions={interactions}
          onEditClick={handleEditClick}
          isEditMode={isEditMode}
          editId={editId}
        />

        {/* RIGHT SIDE: AI ASSISTANT */}
        <AIAssistant />
      </div>
    </div>
  );
}

export default App;
