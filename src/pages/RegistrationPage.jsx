import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const programs = [
  "Accounting",
  "Banking & Finance",
  "Business Administration",
  "Economics",
  "Political Science",
  "International Relations",
  "Public Administration",
  "Mass Communication",
  "Criminology & Security Studies",
  "Sociology",
  "Procurement Management",
  "Nursing Science",
  "Medical Laboratory Science",
  "Public Health",
  "Health Information Management",
  "Human Anatomy",
  "Human Physiology",
  "Biochemistry",
  "Industrial Chemistry",
  "Microbiology",
  "Computer Science",
  "Cybersecurity",
  "Software Engineering",
  "Data Science",
  "Physics with Electronics",
  "Geology",
  "Plant Science & Biotechnology",
  "Remote Sensing and Geoscience Information System",
  "Law",
  "Doctor of Physiotherapy",
  "Doctor of Pharmacy",
  "Medicine & Surgery",
  "Mechanical Engineering",
  "Electrical & Electronics Engineering",
  "Computer Engineering",
  "Mechatronics Engineering",
  "Biomedical Engineering",
  "Telecommunications Engineering",
  "Civil & Environmental Engineering",
  "Library and Information Science",
  "Guidance and Counselling",
  "Biology Education",
  "Chemistry Education"
];


const currentYear = new Date().getFullYear();
const admissionYears = Array.from({ length: 6 }, (_, i) => currentYear - i);

export default function RegistrationPage() {
  const [formData, setFormData] = useState({
    full_name: "",
    matric_number: "",
    email: "",
    password: "",
    confirmPassword: "",
    admission_year: "",
    program: ""
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long!");
      setLoading(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match!");
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post("http://localhost:5000/api/auth/register", {
        full_name: formData.full_name,
        matric_number: formData.matric_number,
        email: formData.email,
        password: formData.password,
        admission_year: formData.admission_year,
        program: formData.program
      });
      setSuccess(response.data.message);
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-6">
      <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-4">Achievers University E-Voting Registration Page</h1>
        {error && <p className="text-red-500 text-center">{error}</p>}
        {success && <p className="text-green-500 text-center">{success}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="text" name="full_name" placeholder="Full Name" value={formData.full_name} onChange={handleChange} required className="w-full p-2 border rounded" />
          <input type="text" name="matric_number" placeholder="Matric Number" value={formData.matric_number} onChange={handleChange} required className="w-full p-2 border rounded" />
          <input type="email" name="email" placeholder="School Email" value={formData.email} onChange={handleChange} required className="w-full p-2 border rounded" />
          <select name="admission_year" value={formData.admission_year} onChange={handleChange} required className="w-full p-2 border rounded">
            <option value="">Select Admission Year</option>
            {admissionYears.map((year) => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
          <select name="program" value={formData.program} onChange={handleChange} required className="w-full p-2 border rounded">
            <option value="">Select Program</option>
            {programs.map((program) => (
              <option key={program} value={program}>{program}</option>
            ))}
          </select>
          <input type="password" name="password" placeholder="Password (Min. 6 characters)" value={formData.password} onChange={handleChange} required className="w-full p-2 border rounded" />
          <input type="password" name="confirmPassword" placeholder="Confirm Password" value={formData.confirmPassword} onChange={handleChange} required className="w-full p-2 border rounded" />
          <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700" disabled={loading}>
            {loading ? "Registering..." : "Register"}
          </button>
        </form>
        <p className="text-center mt-4">Already have an account? <a href="/login" className="text-blue-600">Login</a></p>
      </div>
    </div>
  );
}
