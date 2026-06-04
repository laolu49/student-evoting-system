// src/components/VotingControl.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";

const VotingControl = () => {
    const [votingActive, setVotingActive] = useState(false);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    const token = localStorage.getItem("adminToken"); // adjust if your token is stored differently

    useEffect(() => {
        const fetchVotingStatus = async () => {
            try {
                const res = await axios.get("http://localhost:5000/api/admin/voting-status");
                setVotingActive(res.data.voting_active);
            } catch (error) {
                console.error("Error fetching voting status", error);
            } finally {
                setLoading(false);
            }
        };

        fetchVotingStatus();
    }, []);

    const toggleVotingStatus = async () => {
        try {
            const newStatus = !votingActive;
            const res = await axios.put(
                "http://localhost:5000/api/admin/voting-status",
                { status: newStatus },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setVotingActive(newStatus);
            setMessage(res.data.message);
        } catch (error) {
            console.error("Error updating voting status", error);
            setMessage("Failed to update voting status");
        }
    };

    if (loading) return <div>Loading voting status...</div>;

    return (
        <div className="bg-white p-4 rounded-xl shadow w-full max-w-md mx-auto">
            <h2 className="text-xl font-bold mb-4">Voting Control</h2>
            <p className="mb-2">Current Voting Status: <strong>{votingActive ? "Active 🟢" : "Inactive 🔴"}</strong></p>
            <button
                onClick={toggleVotingStatus}
                className={`px-4 py-2 rounded text-white ${votingActive ? "bg-red-500" : "bg-green-500"}`}
            >
                {votingActive ? "Stop Voting" : "Start Voting"}
            </button>
            {message && <p className="mt-2 text-sm text-gray-600">{message}</p>}
        </div>
    );
};

export default VotingControl;
