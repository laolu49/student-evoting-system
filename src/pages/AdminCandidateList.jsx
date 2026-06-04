import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const AdminCandidateList = () => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingCandidate, setEditingCandidate] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    matric_number: "",
    position: "",
    level: "",
    photo: null, // Still used on frontend, but sent as "picture"
  });

  const navigate = useNavigate();

  useEffect(() => {
    fetchCandidates();
  }, []);

  const fetchCandidates = async () => {
    try {
      const token = localStorage.getItem("adminToken");
      const response = await axios.get("http://localhost:5000/api/admin/candidates", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const verified = response.data.filter(c => c.verified === 1);
      setCandidates(verified);
    } catch (error) {
      console.error("Failed to fetch candidates:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (candidate) => {
    setEditingCandidate(candidate);
    setFormData({
      name: candidate.name,
      matric_number: candidate.matric_number,
      position: candidate.position,
      level: candidate.level,
      photo: null,
    });
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === "photo" ? files[0] : value,
    }));
  };

  const handleUpdate = async () => {
    try {
      const token = localStorage.getItem("adminToken");
      const updateData = new FormData();
      updateData.append("name", formData.name);
      updateData.append("matric_number", formData.matric_number);
      updateData.append("position", formData.position);
      updateData.append("level", formData.level);
      if (formData.photo) updateData.append("picture", formData.photo); // ✅ Correct key for backend

      await axios.put(
        `http://localhost:5000/api/admin/candidates/${editingCandidate.id}`,
        updateData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      alert("Candidate updated successfully.");
      setEditingCandidate(null);
      fetchCandidates();
    } catch (error) {
      console.error("Error updating candidate:", error);
      alert("Failed to update candidate.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to remove this candidate?")) return;

    try {
      const token = localStorage.getItem("adminToken");
      await axios.delete(`http://localhost:5000/api/admin/candidates/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Candidate removed successfully.");
      fetchCandidates();
    } catch (error) {
      console.error("Error deleting candidate:", error);
      alert("Failed to delete candidate.");
    }
  };

  const handleBack = () => {
    navigate("/admin-dashboard");
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="bg-white p-4 rounded shadow max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Verified Candidates</h2>
          <button
            onClick={handleBack}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
          >
            Back to Dashboard
          </button>
        </div>

        {loading ? (
          <p>Loading candidates...</p>
        ) : candidates.length === 0 ? (
          <p>No verified candidates found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border text-sm text-center">
              <thead className="bg-gray-200">
                <tr>
                  <th className="p-2 border">Name</th>
                  <th className="p-2 border">Matric No</th>
                  <th className="p-2 border">Position</th>
                  <th className="p-2 border">Level</th>
                  <th className="p-2 border">Actions</th>
                </tr>
              </thead>
              <tbody>
                {candidates.map((candidate) => (
                  <tr key={candidate.id} className="hover:bg-gray-50">
                    <td className="p-2 border">{candidate.name}</td>
                    <td className="p-2 border">{candidate.matric_number}</td>
                    <td className="p-2 border">{candidate.position}</td>
                    <td className="p-2 border">{candidate.level}</td>
                    <td className="p-2 border">
                      <button
                        className="bg-yellow-500 hover:bg-yellow-600 text-white px-2 py-1 rounded"
                        onClick={() => handleEdit(candidate)}
                      >
                        Edit
                      </button>
                      <button
                        className="bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded ml-2"
                        onClick={() => handleDelete(candidate.id)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {editingCandidate && (
          <div className="mt-6 bg-gray-100 p-4 rounded">
            <h3 className="text-lg font-semibold mb-3">Edit Candidate</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                name="name"
                placeholder="Full Name"
                value={formData.name}
                onChange={handleChange}
                className="p-2 border rounded"
              />
              <input
                type="text"
                name="matric_number"
                placeholder="Matric Number"
                value={formData.matric_number}
                onChange={handleChange}
                className="p-2 border rounded"
              />
              <input
                type="text"
                name="position"
                placeholder="Position"
                value={formData.position}
                onChange={handleChange}
                className="p-2 border rounded"
              />
              <input
                type="text"
                name="level"
                placeholder="Level"
                value={formData.level}
                onChange={handleChange}
                className="p-2 border rounded"
              />
              <input
                type="file"
                name="photo"
                accept="image/*"
                onChange={handleChange}
                className="p-2 border rounded"
              />
            </div>
            <div className="mt-4 flex gap-2">
              <button
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded"
                onClick={handleUpdate}
              >
                Save Changes
              </button>
              <button
                className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded"
                onClick={() => setEditingCandidate(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminCandidateList;
