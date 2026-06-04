import React, { useState, useEffect } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [fullName, setFullName] = useState("");
  const [matricNumber, setMatricNumber] = useState("");
  const [program, setProgram] = useState("");
  const [level, setLevel] = useState("");
  const [canVote, setCanVote] = useState(true);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchUserProfile = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        console.error("No token found. Redirecting to login...");
        window.location.href = "/login";
        return;
      }

      try {
        console.log("Fetching user profile...");
        const res = await axios.get("http://localhost:5000/api/auth/user", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const userData = res.data;
        setUser(userData);
        setFullName(userData.full_name);
        setMatricNumber(userData.matric_number);
        setProgram(userData.program || "N/A");

        // Calculate level based on admission year
        const currentYear = new Date().getFullYear();
        const programDurations = {
          "Medicine & Surgery": 6, "Doctor of Pharmacy": 6, "Nursing Science": 5,
          "Medical Laboratory Science": 5, "Doctor of Physiotherapy": 6, "Public Health": 4,
          "Human Anatomy": 4, "Human Physiology": 4, "Electrical & Electronics Engineering": 5,
          "Computer Engineering": 5, "Mechatronics Engineering": 5, "Biomedical Engineering": 5,
          "Mechanical Engineering": 5, "Law": 5, "Computer Science": 4, "Microbiology": 4,
          "Biochemistry": 4, "Political Science": 4, "Mass Communication": 4
        };

        const maxYears = programDurations[userData.program] || 4; // Default 4 years if not listed
        const yearsSpent = currentYear - userData.admission_year + 1;

        const computedLevel = yearsSpent > maxYears ? "Graduated" : `${yearsSpent}00 Level`;
        setLevel(computedLevel);

        // Determine voting eligibility
        setCanVote(yearsSpent <= maxYears);
      } catch (error) {
        console.error("Error fetching profile:", error);
        if (error.response && error.response.status === 403) {
          console.error("Invalid or expired token. Redirecting to login...");
          localStorage.removeItem("token");
          window.location.href = "/login";
        }
      }
    };
    fetchUserProfile();
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!fullName.trim() && !password.trim()) {
      setMessage("Please enter at least one field to update.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const token = localStorage.getItem("token");
      const updatedData = { full_name: fullName.trim() };

      if (password.trim()) {
        updatedData.password = password.trim();
      }

      const res = await axios.put(
        "http://localhost:5000/api/auth/update-profile",
        updatedData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage(res.data.message || "Profile updated successfully!");
      setPassword(""); // Clear password field after update
    } catch (error) {
      console.error("Error updating profile:", error);
      setMessage(
        error.response?.data?.message || "Error updating profile. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <p>Loading...</p>;

  return (
    <div className="p-4 max-w-md mx-auto mt-40">
      <Navbar />
      <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md">
      <h2 className="text-xl font-bold mb-4">Profile</h2>
      <p><strong>Email:</strong> {user.email}</p>
      <p><strong>Matric Number:</strong> {matricNumber || "N/A"}</p>
      <p><strong>Program:</strong> {program}</p>
      <p><strong>Level:</strong> {level}</p>
      <p><strong>Verified:</strong> {user.verified ? "✅ Yes" : "❌ No"}</p>
      <p>
        <strong>Voting Eligibility:</strong> {canVote ? "✅ Eligible to Vote" : "❌ Graduated, Cannot Vote"}
      </p>
      <form onSubmit={handleUpdate} className="mt-4">
        <label className="block mb-2">
          Full Name:
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="border p-2 w-full"
          />
        </label>
        <label className="block mb-2">
          New Password (Optional):
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="border p-2 w-full"
          />
        </label>
        <button
          type="submit"
          className={`p-2 rounded text-white ${loading ? "bg-gray-400" : "bg-blue-500"}`}
          disabled={loading || (!fullName.trim() && !password.trim())}
        >
          {loading ? "Updating..." : "Update"}
        </button>
      </form>
      {message && <p className="mt-2 text-red-500">{message}</p>}
      </div>
    </div>
  );
};
export default Profile;
