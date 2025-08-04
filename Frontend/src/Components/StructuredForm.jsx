// src/components/StructuredForm.jsx
import React from "react";

// ✅ FIXED Helper function to handle both CREATE (POST) and UPDATE (PUT)
function convertTo24Hour(timeStr) {
  const [time, modifier] = timeStr.split(" ");
  let [hours, minutes] = time.split(":");

  if (modifier === "PM" && hours !== "12") {
    hours = String(parseInt(hours, 10) + 12);
  } else if (modifier === "AM" && hours === "12") {
    hours = "00";
  }

  return `${hours.padStart(2, "0")}:${minutes}`;
}

const saveInteraction = async (data, isEditMode, editId) => {
  const url = isEditMode
    ? `http://127.0.0.1:8000/interactions/${editId}`
    : "http://127.0.0.1:8000/interactions/";
  const method = isEditMode ? "PUT" : "POST";

  if (!data.date || !data.time) {
    throw new Error("Both date and time are required.");
  }

  const time24 = convertTo24Hour(data.time); // 🧠 convert AM/PM → 24hr
  const dateTimeString = `${data.date}T${time24}`;
  const isoDateTime = new Date(dateTimeString);

  if (isNaN(isoDateTime.getTime())) {
    throw new Error(`Invalid date or time value: ${dateTimeString}`);
  }

  const dataToSend = {
    ...data,
    interaction_time: isoDateTime.toISOString(),
  };

  delete dataToSend.date;
  delete dataToSend.time;

  const response = await fetch(url, {
    method: method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dataToSend),
  });

  if (!response.ok) {
    const errData = await response.json();
    console.error("❌ Backend error:", errData);
    throw new Error(
      typeof errData === "string" ? errData : JSON.stringify(errData)
    );
  }
  return response.json();
};
function StructuredForm({
  formData,
  onFormChange,
  onFormSuccess,
  interactions,
  onEditClick,
  isEditMode,
  editId,
}) {
  const handleChange = (e) => {
    onFormChange(e.target.name, e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await saveInteraction(formData, isEditMode, editId);
      alert(`Interaction ${isEditMode ? "updated" : "logged"} successfully!`);
      onFormSuccess();
    } catch (error) {
      console.error("❌ Submission error:", error);
      alert(`Error: ${error.message || error}`);
    }
  };

  return (
    <div className="lg:w-2/3 w-full p-6 bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col">
      <form
        onSubmit={handleSubmit}
        className="space-y-6 flex-grow overflow-y-auto pr-4"
      >
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800">
            {isEditMode
              ? `Editing Interaction #${editId}`
              : "Interaction Details"}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="hcp_name"
                className="block text-sm font-medium text-gray-600"
              >
                HCP Name
              </label>
              <input
                type="text"
                name="hcp_name"
                value={formData.hcp_name || ""}
                onChange={handleChange}
                className="mt-1 w-full p-2 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label
                htmlFor="interaction_type"
                className="block text-sm font-medium text-gray-600"
              >
                Interaction Type
              </label>
              <select
                name="interaction_type"
                value={formData.interaction_type || "In-Person Visit"}
                onChange={handleChange}
                className="mt-1 w-full p-2 border border-gray-300 rounded-md"
              >
                <option>In-Person Visit</option>
                <option>Video Conference</option>
                <option>Phone Call</option>
                <option>Email</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="date"
                className="block text-sm font-medium text-gray-600"
              >
                Date
              </label>
              <input
                type="date"
                name="date"
                value={formData.date || ""}
                onChange={handleChange}
                className="mt-1 w-full p-2 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label
                htmlFor="time"
                className="block text-sm font-medium text-gray-600"
              >
                Time
              </label>
              <input
                type="time"
                name="time"
                value={formData.time || ""}
                onChange={handleChange}
                className="mt-1 w-full p-2 border border-gray-300 rounded-md"
              />
            </div>
          </div>
          <div>
            <label
              htmlFor="attendees"
              className="block text-sm font-medium text-gray-600"
            >
              Other Attendees
            </label>
            <input
              type="text"
              name="attendees"
              value={formData.attendees || ""}
              onChange={handleChange}
              className="mt-1 w-full p-2 border border-gray-300 rounded-md"
              placeholder="e.g., Nurse Joy, Dr. Oak"
            />
          </div>
          <div>
            <label
              htmlFor="topics_discussed"
              className="block text-sm font-medium text-gray-600"
            >
              Topics Discussed
            </label>
            <textarea
              name="topics_discussed"
              value={formData.topics_discussed || ""}
              onChange={handleChange}
              rows="3"
              className="mt-1 w-full p-2 border border-gray-300 rounded-md"
            ></textarea>
          </div>
        </div>
        <div className="space-y-4 border-t border-gray-200 pt-6">
          <h3 className="text-lg font-semibold text-gray-800">
            Materials & Outcomes
          </h3>
          <div>
            <label
              htmlFor="materials_shared"
              className="block text-sm font-medium text-gray-600"
            >
              Materials / Samples
            </label>
            <input
              type="text"
              name="materials_shared"
              value={formData.materials_shared || ""}
              onChange={handleChange}
              className="mt-1 w-full p-2 border border-gray-300 rounded-md"
              placeholder="e.g., Clinical trial PDF, Box of samples"
            />
          </div>
          <div>
            <label
              htmlFor="outcomes"
              className="block text-sm font-medium text-gray-600"
            >
              Outcomes / Follow-up Actions
            </label>
            <textarea
              name="outcomes"
              value={formData.outcomes || ""}
              onChange={handleChange}
              rows="3"
              className="mt-1 w-full p-2 border border-gray-300 rounded-md"
              placeholder="e.g., Agreed to trial with 2 patients"
            ></textarea>
          </div>
        </div>
        <div className="space-y-4 border-t border-gray-200 pt-6">
          <h3 className="text-lg font-semibold text-gray-800">
            Observed HCP Sentiment
          </h3>
          <div className="flex items-center space-x-6">
            {["Positive", "Neutral", "Negative"].map((s) => (
              <label key={s} className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="sentiment"
                  value={s}
                  checked={formData.sentiment === s}
                  onChange={handleChange}
                  className="form-radio h-4 w-4 text-blue-600"
                />
                <span>{s}</span>
              </label>
            ))}
          </div>
        </div>
      </form>

      <div className="flex justify-end pt-4 border-t border-gray-200 mt-auto flex-shrink-0">
        <button
          onClick={handleSubmit}
          className="px-6 py-2 bg-gray-800 text-white font-semibold rounded-lg shadow-md hover:bg-gray-900"
        >
          {isEditMode ? "Save Changes" : "Log Interaction"}
        </button>
      </div>

      <div className="mt-6 border-t pt-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">
          Recent Interactions
        </h3>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {interactions && interactions.length > 0 ? (
            interactions.map((item) => (
              <div
                key={item.id}
                className="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100"
              >
                <div>
                  <p className="font-semibold text-gray-800">{item.hcp_name}</p>
                  <p className="text-sm text-gray-600">
                    {item.interaction_type} 
                  </p>
                </div>
                <button
                  onClick={() => onEditClick(item)}
                  className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
                >
                  Edit
                </button>
              </div>
            ))
          ) : (
            <p className="text-sm text-gray-500 text-center py-4">
              No recent interactions to display.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default StructuredForm;
