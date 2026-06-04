import { useState } from "react";
import axios from "axios";

const AdminCandidateRegistration = () => {
  const [formData, setFormData] = useState({
    name: "",
    matricNumber: "",
    position: "",
    level: "",
    picture: null, // ✅ field name matches backend
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const levels = ["100L", "200L", "300L", "400L", "500L", "600L"];
  const positions = [
    "President", "Vice President", "General Secretary", "Assistant Secretary",
    "Financial Secretary", "Treasurer", "PRO", "Welfare Director",
    "Social Director", "Sports Director", "Academic Director"
  ];

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  const resetForm = () => {
    setFormData({
      name: "",
      matricNumber: "",
      position: "",
      level: "",
      picture: null,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const adminToken = localStorage.getItem("adminToken");
    if (!adminToken) {
      setError("Unauthorized: Admin login required.");
      return;
    }

    try {
      const form = new FormData();
      form.append("name", formData.name);
      form.append("matric_number", formData.matricNumber);
      form.append("position", formData.position);
      form.append("level", formData.level);
      if (formData.picture) form.append("picture", formData.picture); // ✅ match backend

      const res = await axios.post(
        "http://localhost:5000/api/admin/register-candidate",
        form,
        {
          headers: {
            Authorization: `Bearer ${adminToken}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setSuccess(res.data.message || "Candidate registered successfully.");
      resetForm();
      setTimeout(() => setSuccess(""), 4000);
    } catch (err) {
      const msg = err.response?.data?.message || "Error registering candidate.";
      setError(msg);
      setTimeout(() => setError(""), 4000);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="bg-white p-6 md:p-8 rounded-xl shadow-lg w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-6 text-blue-700">Register Candidate</h2>

        {error && <div className="text-red-600 text-sm text-center mb-4">{error}</div>}
        {success && <div className="text-green-600 text-sm text-center mb-4">{success}</div>}

        <form onSubmit={handleSubmit} encType="multipart/form-data">
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleChange}
            className="w-full p-2 border rounded mb-3 focus:outline-blue-500"
            required
          />

          <input
            type="text"
            name="matricNumber"
            placeholder="Matric Number"
            value={formData.matricNumber}
            onChange={handleChange}
            className="w-full p-2 border rounded mb-3 focus:outline-blue-500"
            required
          />

          <select
            name="position"
            value={formData.position}
            onChange={handleChange}
            className="w-full p-2 border rounded mb-3 bg-white text-gray-700"
            required
          >
            <option value="" disabled>Select Position</option>
            {positions.map((pos) => (
              <option key={pos} value={pos}>{pos}</option>
            ))}
          </select>

          <select
            name="level"
            value={formData.level}
            onChange={handleChange}
            className="w-full p-2 border rounded mb-3 bg-white text-gray-700"
            required
          >
            <option value="" disabled>Select Level</option>
            {levels.map((lvl) => (
              <option key={lvl} value={lvl}>{lvl}</option>
            ))}
          </select>

          <input
            type="file"
            name="picture" // ✅ matches backend
            accept="image/*"
            onChange={handleChange}
            className="w-full p-2 border rounded mb-4"
          />

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded transition"
          >
            Register Candidate
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminCandidateRegistration;
