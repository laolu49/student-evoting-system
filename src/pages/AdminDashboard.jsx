import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import VotingControl from "../components/VotingControl";

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        candidates: 0,
        votes: 0,
        positions: 0,
        voters: 0,
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [resetting, setResetting] = useState(false);

    const API_BASE = "http://localhost:5000";

    const handleLogout = () => {
        localStorage.removeItem("adminToken");
        navigate("/admin-login");
    };

    const handleResetElection = async () => {
        const confirmReset = window.confirm(
            "Are you sure you want to reset the election? This will clear all votes!"
        );
        if (!confirmReset) return;

        try {
            setResetting(true);
            const token = localStorage.getItem("adminToken");
            await axios.post(
                `${API_BASE}/api/admin/reset-election`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );
            alert("Election reset successfully.");
            window.location.reload();
        } catch (err) {
            console.error("Failed to reset election:", err);
            alert("Failed to reset election. Check console for details.");
        } finally {
            setResetting(false);
        }
    };

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const token = localStorage.getItem("adminToken");
                const response = await axios.get(`${API_BASE}/api/admin/dashboard-stats`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setStats(response.data);
            } catch (err) {
                console.error("Error fetching dashboard stats:", err);
                setError("Failed to load dashboard statistics.");
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Navigation Bar */}
            <nav className="bg-gray-800 text-white px-6 py-4 flex justify-between items-center shadow">
                <h1 className="text-xl font-bold">Admin Dashboard</h1>
                <div className="space-x-4 text-sm md:text-base">
                    <button onClick={() => navigate("/admin-dashboard")} className="hover:underline">Dashboard</button>
                    <button onClick={() => navigate("/admin/register-candidate")} className="hover:underline">Register</button>
                    <button onClick={() => navigate("/admin/candidates")} className="hover:underline">View Candidates</button>
                    <button onClick={() => navigate("/admin/results")} className="hover:underline">View Results</button>
                    <button onClick={handleLogout} className="hover:underline">Logout</button>
                </div>
            </nav>

            {/* Main Content */}
            <div className="max-w-6xl mx-auto py-10 px-4 grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Voting Control */}
                <div className="bg-white p-6 rounded-xl shadow-md">
                    <VotingControl />
                </div>

                {/* Stats Overview */}
                <div className="bg-white p-6 rounded-xl shadow-md">
                    <h2 className="text-lg font-semibold mb-4">Election Overview</h2>
                    {loading ? (
                        <div className="flex justify-center items-center h-40">
                            <svg className="animate-spin h-8 w-8 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                            </svg>
                        </div>
                    ) : error ? (
                        <div className="text-red-600 text-center">{error}</div>
                    ) : (
                        <div className="grid grid-cols-2 gap-4 text-center">
                            <div className="bg-blue-100 p-4 rounded-lg">
                                <p className="text-2xl font-bold">{stats.candidates}</p>
                                <p className="text-sm">Candidates</p>
                            </div>
                            <div className="bg-green-100 p-4 rounded-lg">
                                <p className="text-2xl font-bold">{stats.votes}</p>
                                <p className="text-sm">Votes Cast</p>
                            </div>
                            <div className="bg-yellow-100 p-4 rounded-lg">
                                <p className="text-2xl font-bold">{stats.positions}</p>
                                <p className="text-sm">Positions</p>
                            </div>
                            <div className="bg-purple-100 p-4 rounded-lg">
                                <p className="text-2xl font-bold">{stats.voters}</p>
                                <p className="text-sm">Registered Voters</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Quick Actions */}
                <div className="md:col-span-2 bg-white p-6 rounded-xl shadow-md mt-4">
                    <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
                    <div className="flex flex-wrap gap-4">
                        <button
                            onClick={() => navigate("/admin/register-candidate")}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded shadow"
                        >
                            ➕ Register Candidate
                        </button>
                        <button
                            onClick={() => navigate("/admin/candidates")}
                            className="bg-gray-700 hover:bg-gray-800 text-white px-4 py-2 rounded shadow"
                        >
                            👥 View Candidates
                        </button>
                        <button
                            onClick={() => navigate("/admin/results")}
                            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded shadow"
                        >
                            📊 View Results
                        </button>
                        <button
                            onClick={handleResetElection}
                            disabled={resetting}
                            className={`${
                                resetting ? "bg-red-400" : "bg-red-600 hover:bg-red-700"
                            } text-white px-4 py-2 rounded shadow`}
                        >
                            {resetting ? "Resetting..." : "🧹 Reset Election"}
                        </button>
                        <button
                            onClick={handleLogout}
                            className="bg-black hover:bg-gray-800 text-white px-4 py-2 rounded shadow"
                        >
                            🔐 Logout
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
